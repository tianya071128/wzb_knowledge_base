// This file contains methods responsible for removing a node.

import { hooks } from "./lib/removal-hooks.ts";
import { getCachedPaths } from "../cache.ts";
import { _replaceWith } from "./replacement.ts";
import type NodePath from "./index.ts";
import { REMOVED, SHOULD_SKIP } from "./index.ts";
import * as t from "@babel/types";
import { updateSiblingKeys } from "./modification.ts";
import { resync } from "./context.ts";

export function remove(this: NodePath<t.Node | null>) {
  _assertUnremoved.call(this);

  resync.call(this);

  const handledByHook =
    this.parentPath &&
    hooks.some(fn => fn(this as NodePath<t.Node>, this.parentPath));

  if (!handledByHook) {
    if (this.node && !this.opts?.noScope) {
      // Remove scope information relative to this node
      const bindings = t.getBindingIdentifiers(this.node, false, false, true);
      Object.keys(bindings).forEach(name => this.scope.removeBinding(name));
    }

    this.shareCommentsWithSiblings();

    if (Array.isArray(this.container)) {
      this.container.splice(this.key as number, 1);
      updateSiblingKeys.call(this, this.key as number, -1);
    } else {
      _replaceWith.call(this, null);
    }
  }

  // Mark the path as removed.
  this._traverseFlags |= SHOULD_SKIP | REMOVED;
  if (this.parent) {
    getCachedPaths(this)?.delete(this.node!);
  }
  this.node = null;
}

/**
 * 节点要是已经被删掉了，就不许再改它，直接报错
 */
export function _assertUnremoved(this: NodePath<t.Node | null>) {
  // removed 是 path 上的一个开关：调用过 path.remove() 后会被置为 true，
  if (this.removed) {
    // 抛出错误
    throw this.buildCodeFrameError(
      "NodePath has been removed so is read-only.",
    );
  }
}
