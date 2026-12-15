import { DefaultTheme } from 'vitepress';

const sidebar: DefaultTheme.Sidebar = {
  '/html/': [
    {
      text: '基础元素', // 分组标题
      collapsed: false, // 如果为“false”，则组是可折叠的，但默认情况下是展开的
      base: '/html/',
      items: [
        {
          text: 'HTML 介绍',
          link: 'home',
        },
        {
          text: '全局属性',
          link: 'global',
        },
        {
          text: 'Head 元素',
          link: 'head',
        },
        {
          text: 'Meta 元素',
          link: 'meta',
        },
        {
          text: 'img 元素',
          link: 'img',
        },
        {
          text: 'a 元素',
          link: 'a',
        },
        {
          text: '其他主题',
          link: 'other',
        },
      ],
    },
    {
      text: '表单', // 分组标题
      collapsed: false, // 如果为“false”，则组是可折叠的，但默认情况下是展开的
      base: '/html/',
      items: [
        {
          text: '表单元素',
          link: 'form',
        },
        {
          text: '获取表单元素数据',
          link: 'form_data',
        },
        {
          text: 'js 表单操作',
          link: 'form_js',
        },
      ],
    },
  ],
  '/css/': [
    {
      text: 'CSS概念', // 分组标题
      collapsed: false, // 如果为“false”，则组是可折叠的，但默认情况下是展开的
      base: '/css/',
      items: [
        {
          text: 'css 基础概念',
          link: 'home',
        },
        {
          text: '层叠、优先级和继承',
          link: 'cascade_and_inheritance',
        },
        {
          text: '盒模型',
          link: 'the_box_model',
        },
        {
          text: '层叠上下文',
          link: 'the_stacking_context',
        },
        {
          text: '格式化上下文',
          link: 'formatting_context',
        },
        {
          text: '可替换元素',
          link: 'replaced_element',
        },
      ],
    },
    {
      text: 'CSS模块', // 分组标题
      collapsed: false, // 如果为“false”，则组是可折叠的，但默认情况下是展开的
      base: '/css/',
      items: [
        {
          text: 'CSS 选择器',
          link: 'selector',
        },
        {
          text: 'CSS 伪元素',
          link: 'pseudoElements',
        },
        {
          text: 'CSS 伪类',
          link: 'pseudoClasses',
        },
        {
          text: '值和单位',
          link: 'values_units',
        },
      ],
    },
    {
      text: 'CSS布局', // 分组标题
      collapsed: false, // 如果为“false”，则组是可折叠的，但默认情况下是展开的
      base: '/css/',
      items: [
        {
          text: 'CSS 布局',
          link: 'layout',
        },
        {
          text: 'CSS 正常布局流',
          link: 'normal_flow',
        },
        {
          text: '浮动和定位布局',
          link: 'flatandposition',
        },
        {
          text: '弹性布局',
          link: 'flexBox',
        },
        {
          text: '网格布局',
          link: 'grid',
        },
      ],
    },
    {
      text: '其他', // 分组标题
      collapsed: false, // 如果为“false”，则组是可折叠的，但默认情况下是展开的
      base: '/css/',
      items: [
        {
          text: 'CSS 属性',
          link: 'property',
        },
        {
          text: 'CSS 函数',
          link: 'function',
        },
        {
          text: 'CSS 文本',
          link: 'text',
        },
        {
          text: '问题',
          link: 'issues',
        },
      ],
    },
  ],
  '/js/': [
    {
      text: 'ES',
      collapsed: false, // 如果为“false”，则组是可折叠的，但默认情况下是展开的
      base: '/js/',
      items: [
        {
          text: 'ES 基础概念',
          link: 'home',
        },
        {
          text: '内存机制-数据是如何存储的',
          link: 'memory',
        },
        {
          text: '内存机制-垃圾回收',
          link: 'recovery',
        },
        {
          text: '内存机制-内存检测和内存泄露',
          link: 'check',
        },
        {
          text: '执行机制-执行上下文、调用栈',
          link: 'executionContext',
        },
        {
          text: '执行机制-作用域、作用域链',
          link: 'scope',
        },
        {
          text: '执行机制-事件循环(evnet loop)',
          link: 'eventloop',
        },
        {
          text: 'V8编译 - 运行时环境',
          link: 'environment',
        },
        {
          text: '数据类型 - 函数和闭包',
          link: 'function',
        },
      ],
    },
    {
      text: 'DOM',
      collapsed: false, // 如果为“false”，则组是可折叠的，但默认情况下是展开的
      base: '/js/',
      items: [
        {
          text: 'DOM',
          link: 'DOM',
        },
        {
          text: '节点操作',
          link: 'DOMAPI',
        },
        {
          text: '几何位置',
          link: 'geometry',
        },
        {
          text: '事件',
          link: 'event',
        },
        {
          text: '事件类型',
          link: 'eventType',
        },
      ],
    },
    {
      text: 'web API',
      collapsed: false, // 如果为“false”，则组是可折叠的，但默认情况下是展开的
      base: '/js/',
      items: [
        {
          text: '数据存储',
          items: [
            {
              text: 'cookie',
              link: 'cookie',
            },
            {
              text: 'Web Storage',
              link: 'WebStorage',
            },
            {
              text: 'IndexedDB',
              link: 'IndexedDB',
            },
          ],
        },
        {
          text: '二进制数据，文件',
          items: [
            {
              text: 'ArrayBuffer',
              link: 'ArrayBuffer',
            },
            {
              text: 'Blob、File、FileReader',
              link: 'File',
            },
            {
              text: '文件操作',
              link: 'operation',
            },
          ],
        },
        {
          text: '网络请求',
          items: [
            {
              text: 'XMLHttpRequest',
              link: 'xhr',
            },
            {
              text: '轮询',
              link: 'polling',
            },
            {
              text: 'WebSocket',
              link: 'webSocket',
            },
          ],
        },
      ],
    },
  ],
  '/browser/': [
    {
      text: '浏览器渲染',
      collapsed: false, // 如果为“false”，则组是可折叠的，但默认情况下是展开的
      base: '/browser/',
      items: [
        {
          text: 'Chrome 基础架构',
          link: 'home',
        },
        {
          text: '导航流程：输入 URL 到页面展示',
          link: 'navigation',
        },
        {
          text: '渲染流程',
          link: 'render',
        },
        {
          text: '渲染流程 - 相关概念',
          link: 'concept',
        },
      ],
    },
    {
      text: '浏览器安全',
      collapsed: false, // 如果为“false”，则组是可折叠的，但默认情况下是展开的
      base: '/browser/',
      items: [
        {
          text: '跨站脚本攻击（XSS）',
          link: 'xss',
        },
        {
          text: '跨站请求伪造（CSRF）',
          link: 'csrf',
        },
      ],
    },
  ],
  '/babel/': [
    {
      base: '/babel/',
      items: [
        {
          text: 'babel 介绍',
          link: 'home',
        },
        {
          text: '配置文件',
          link: 'configFile',
        },
        {
          text: '配置选项',
          link: 'configOptions',
        },
        {
          text: '预设',
          link: 'presets',
        },
        {
          text: '官方预设：@babel/preset-env',
          link: 'presetsEnv',
        },
        {
          text: '插件',
          link: 'plugins',
        },
        {
          text: 'babel 架构',
          link: 'framework',
        },
      ],
    },
  ],
  '/sass/': [
    {
      base: '/sass/',
      items: [
        {
          text: 'Sass(Scss) 介绍',
          link: 'home',
        },
        {
          text: 'CSS 功能扩展',
          link: 'extensions',
        },
        {
          text: 'SassScript',
          link: 'sassScript',
        },
        {
          text: '基础规则',
          link: 'rules',
        },
        {
          text: '流控制规则',
          link: 'flowControl',
        },
        {
          text: '混入(Mixins)',
          link: 'mixin',
        },
        {
          text: '函数(Function)',
          link: 'function',
        },
        {
          text: '扩展(Extend)',
          link: 'extend',
        },
        {
          text: '导入(Import)',
          link: 'import',
        },
        {
          text: '模块系统(Use)',
          link: 'use',
        },
      ],
    },
  ],
  '/eslint/': [
    {
      base: '/eslint/',
      items: [
        {
          text: 'ESLint 介绍',
          link: 'home',
        },
        {
          text: 'ESLint 配置',
          link: 'config',
        },
        {
          text: 'ESLint 格式化程序',
          link: 'formatters',
        },
        {
          text: 'ESLint 插件',
          link: 'plugins',
        },
      ],
    },
  ],
  '/vscode/': [
    {
      base: '/vscode/',
      items: [
        {
          text: '设置',
          link: 'home',
        },
        {
          text: '概述',
          link: 'summary',
        },
        {
          text: '调试',
          link: 'debug',
        },
        {
          text: '快捷键',
          base: '/',
          link: 'wzb_knowledge_base/other/vscode快捷键.pdf',
          target: '_blank',
        },
      ],
    },
  ],
  '/pnpm/': [
    {
      base: '/pnpm/',
      items: [
        {
          text: '介绍',
          link: 'home',
        },
        {
          text: '工作空间（Workspace）',
          link: 'workspaces',
        },
        {
          text: 'Catalogs',
          link: 'catalogs',
        },
        {
          text: '问题(FAQ)',
          link: 'issue',
        },
      ],
    },
  ],
  '/vite/': [
    {
      base: '/vite/',
      items: [
        {
          text: 'HMR',
          link: 'HMR',
        },
      ],
    },
  ],
  '/npm/': [
    {
      base: '/npm/',
      text: 'npm 基础',
      collapsed: false, // 如果为“false”，则组是可折叠的，但默认情况下是展开的
      items: [
        {
          text: 'npm',
          link: 'home',
        },
        {
          text: '配置',
          link: 'config',
        },
        {
          text: '文件夹结构',
          link: 'folders',
        },
        {
          text: '脚本',
          link: 'scripts',
        },
        {
          text: '发布包',
          link: 'publishPackage',
        },
      ],
    },
    {
      base: '/npm/',
      text: '命令',
      collapsed: false, // 如果为“false”，则组是可折叠的，但默认情况下是展开的
      items: [
        {
          text: '管理依赖',
          items: [
            {
              text: 'install 安装包',
              link: 'npm-install',
            },
            {
              text: 'update 更新包',
              link: 'npm-update',
            },
            {
              text: 'uninstall 卸载包',
              link: 'npm-uninstall',
            },
            {
              text: 'dedupe 去除重复包',
              link: 'npm-dedupe',
            },
          ],
        },
        {
          text: '查看依赖',
          items: [
            {
              text: 'ls 查看已安装包',
              link: 'npm-ls',
            },
            {
              text: 'outdated 检查过时包',
              link: 'npm-outdated',
            },
            {
              text: 'docs 打开包主页',
              link: 'npm-docs',
            },
            {
              text: 'bugs 打开包 bugs 地址',
              link: 'npm-bugs',
            },
            {
              text: 'view 远程查看包信息',
              link: 'npm-view',
            },
            {
              text: 'search 搜索远程包',
              link: 'npm-search',
            },
          ],
        },
        {
          text: '运行脚本',
          items: [
            {
              text: 'run-script 运行脚本',
              link: 'npm-run-script',
            },
            {
              text: 'test 运行 test 脚本',
              link: 'npm-test',
            },
            {
              text: 'start 运行 start 脚本',
              link: 'npm-start',
            },
            {
              text: 'stop 运行 stop 脚本',
              link: 'npm-stop',
            },
          ],
        },
        {
          text: '发布包',
          items: [
            {
              text: 'publish 发布包',
              link: 'npm-publish',
            },
            {
              text: 'deprecate 弃用包的某个版本',
              link: 'npm-deprecate',
            },
            {
              text: 'dist-tag 包标签',
              link: 'npm-dist-tag',
            },
          ],
        },
        {
          text: '账户操作',
          items: [
            {
              text: 'login 登录',
              link: 'npm-login',
            },
            {
              text: 'logout 登出',
              link: 'npm-logout',
            },
            {
              text: 'token 令牌',
              link: 'npm-token',
            },
          ],
        },
        {
          text: '其他',
          items: [
            {
              text: 'init 初始化工程',
              link: 'npm-init',
            },
            {
              text: 'config 配置',
              link: 'npm-config',
            },
            {
              text: 'help 帮助',
              link: 'npm-help',
            },
            {
              text: 'ping',
              link: 'npm-ping',
            },
            {
              text: 'root 根目录',
              link: 'npm-root',
            },
          ],
        },
      ],
    },
    {
      base: '/npm/',
      text: 'npm 概念',
      collapsed: false, // 如果为“false”，则组是可折叠的，但默认情况下是展开的
      items: [
        {
          text: '包名称',
          link: 'spec',
        },
        {
          text: '范围包',
          link: 'scope',
        },
        {
          text: '依赖分类',
          link: 'depend',
        },
        {
          text: '版本规范',
          link: 'version',
        },
        {
          text: '包入口',
          link: 'entrance',
        },
        {
          text: '包安装机制',
          link: 'install',
        },
        {
          text: 'package 文件',
          link: 'packageFile',
        },
      ],
    },
  ],
  '/http/': [
    {
      base: '/http/',
      items: [
        {
          text: 'HTTP 介绍',
          link: 'home',
        },
        {
          text: 'HTTP 请求方法',
          link: 'method',
        },
        {
          text: 'HTTP 状态码',
          link: 'status',
        },
        {
          text: 'HTTP 内容协商',
          link: 'content',
        },
        {
          text: 'HTTP 连接管理',
          link: 'connection',
        },
        {
          text: 'HTTP cookie',
          link: 'cookie',
        },
        {
          text: 'HTTP 缓存',
          link: 'cache',
        },
        {
          text: 'HTTP 传输大文件',
          link: 'bigFile',
        },
        {
          text: 'HTTP 跨域资源共享（CORS）',
          link: 'cors',
        },
        {
          text: 'HTTP 抓包分析',
          link: 'capture',
        },
        {
          text: 'HTTP 问题',
          link: 'issue',
        },
      ],
    },
  ],
  '/https/': [
    {
      base: '/https/',
      items: [
        {
          text: 'HTTPS 基本概念',
          link: 'home',
        },
        {
          text: 'HTTPS 如何解决安全性？',
          link: 'security',
        },
        {
          text: 'TLS',
          link: 'tls',
          items: [
            {
              text: 'TLS1.2 连接过程',
              link: 'tls_handshake',
            },
            {
              text: '证书',
              link: 'tls_certificate',
            },
            {
              text: 'TLS 相关概念',
              link: 'tls_concept',
            },
          ],
        },
        {
          text: 'HTTPS 代理',
          link: 'proxy',
        },
        {
          text: '抓包分析',
          link: 'capture',
        },
        {
          text: 'HTTPS 问题',
          link: 'issue',
        },
      ],
    },
  ],
  '/h2/': [
    {
      base: '/h2/',
      items: [
        {
          text: 'HTTP2 基本概念',
          link: 'home',
        },
        {
          text: 'HTTP2 连接',
          link: 'connection',
        },
        {
          text: 'HTTP2 流',
          link: 'stream',
        },
        {
          text: 'HTTP2 帧',
          link: 'frame',
        },
        {
          text: 'HTTP2 特性',
          items: [
            {
              text: '多路复用',
              link: 'multiplexing',
            },
            {
              text: '头部压缩',
              link: 'header_compress',
            },
            {
              text: '服务端推送',
              link: 'server_push',
            },
          ],
        },
        {
          text: 'HTTP2 问题',
          link: 'issue',
        },
      ],
    },
  ],
  '/tcp/': [
    {
      base: '/tcp/',
      items: [
        {
          text: 'TCP 基本概念',
          link: 'home',
        },
        {
          text: 'TCP 头部格式',
          link: 'header_format',
          items: [
            {
              text: '可选选项',
              link: 'header_option',
            },
          ],
        },
        {
          text: 'TCP 建立连接',
          link: 'establishing_connection',
          items: [
            {
              text: '三次握手',
              items: [
                {
                  link: 'connection_one',
                  text: '第一次握手',
                },
                {
                  link: 'connection_two',
                  text: '第二次握手',
                },
                {
                  link: 'connection_three',
                  text: '第三次握手',
                },
                {
                  link: 'connection_why_three',
                  text: '为什么需要三次握手',
                },
                {
                  link: 'connection_lose',
                  text: '握手中丢失包',
                },
              ],
            },
          ],
        },
        {
          text: 'TCP 数据收发',
          link: 'data_transmission',
          items: [
            {
              text: '重传机制',
              link: 'data_retransmission',
            },
            {
              text: '流量控制',
              link: 'data_flow_control',
            },
            {
              text: '拥塞控制',
              link: 'data_congestion_control',
            },
          ],
        },
        {
          text: 'TCP 断开连接',
          link: 'connection_close',
          items: [
            {
              text: '第一次挥手',
              link: 'connection_close_first',
            },
            {
              text: '第二次挥手',
              link: 'connection_close_second',
            },
            {
              text: '第三次挥手',
              link: 'connection_close_third',
            },
            {
              text: '第四次挥手',
              link: 'connection_close_fourth',
            },
            {
              text: '为什么需要四次挥手',
              link: 'connection_close_why_four',
            },
            {
              text: '挥手中丢失包',
              link: 'connection_close_lose',
            },
          ],
        },
      ],
    },
  ],
  '/ipv4/': [
    {
      base: '/ipv4/',
      items: [
        {
          text: 'IPv4 简介',
          link: 'home',
        },
        {
          text: 'IPv4 地址的结构',
          link: 'ipv4_address',
          items: [
            {
              text: 'IPv4(网络号和主机号)的分类',
              items: [
                { text: '有类编址', link: 'classful' },
                { text: '无类编址', link: 'classless' },
              ],
            },
            {
              text: 'IPv4 地址的分配',
              link: 'address_allocation',
            },
          ],
        },
        {
          text: 'IP 报文',
          link: 'packet',
          items: [{ text: 'IP 报文抓包', link: 'packet_capture' }],
        },
        {
          text: 'IP 配置协议',
          link: 'supporting_protocols',
          items: [
            {
              text: 'DHCP: 动态主机配置协议',
              link: 'dhcp',
              items: [
                { text: 'DHCP 报文详解', link: 'dhcp_packet' },
                { text: '获取指定 IP', link: 'dhcp_specific_ip' },
              ],
            },
            {
              text: 'ARP: 地址解析协议',
              link: 'arp',
              items: [{ text: 'ARP 协议抓包', link: 'arp_capture' }],
            },
            {
              text: 'ICMP: 互联网控制报文协议',
              link: 'icmp',
              items: [{ text: 'ping 命令', link: 'ping' }],
            },
          ],
        },
        {
          text: '路由',
          link: 'routing',
          items: [{ text: '路由选路', link: 'route_selection' }],
        },
        {
          text: 'NAT: 网络地址转换技术',
          link: 'nat',
        },
        {
          text: '网络通信的三种基本模式',
          link: 'communication_modes',
          items: [
            {
              text: '单播',
              link: 'unicast',
            },
          ],
        },
      ],
    },
  ],
  '/node/': [
    {
      text: 'Node.js 基础概念',
      collapsed: false, // 如果为“false”，则组是可折叠的，但默认情况下是展开的
      base: '/node/',
      items: [
        {
          text: 'Node.js',
          link: 'home',
        },
        {
          text: '模块系统',
          link: 'module',
        },
      ],
    },
    {
      text: 'Node.js 模块',
      collapsed: false, // 如果为“false”，则组是可折叠的，但默认情况下是展开的
      base: '/node/',
      items: [
        {
          text: 'Path 路径',
          link: 'path',
        },
        {
          text: 'Url 网址',
          link: 'url',
          items: [
            {
              text: 'URL 类',
              link: 'url_class',
            },
            {
              text: 'URLSearchParams 类',
              link: 'URLSearchParams',
            },
          ],
        },
        {
          text: 'Buffer 缓冲区',
          link: 'buffer',
          items: [
            {
              text: 'Blob 和 File',
              link: 'blobAndFile',
            },
          ],
        },
        {
          text: 'Events 事件触发器',
          link: 'events',
          items: [
            {
              text: 'EventEmitter 类',
              link: 'eventEmitter',
            },
            {
              text: 'EventTarget 和 Event',
              link: 'eventTargetAndEvent',
            },
          ],
        },
        {
          text: 'Stream 流',
          link: 'Stream',
          items: [
            {
              text: 'Stream API',
              link: 'StreamAPI',
            },
            {
              text: '可读流（Readable）',
              link: 'StreamReadable',
            },
            {
              text: '可写流（Writable）',
              link: 'StreamWritable',
            },
            {
              text: '双工流（Duplex）和转换流（Transform）',
              link: 'StreamDuplexAndTransform',
            },
          ],
        },
      ],
    },
  ],
  '/devtools/': [
    {
      base: '/devtools/',
      items: [
        {
          text: 'Chrome 开发者工具',
          link: 'home',
        },

        {
          text: '元素(Element)',
          link: 'element',
          items: [
            {
              text: '样式窗格(Style)',
              link: 'style',
            },
          ],
        },
        {
          text: '控制台(Console)',
          link: 'console',
        },
        {
          text: '网络(Network)',
          link: 'network',
        },
        {
          text: '应用(Application)',
          link: 'application',
          items: [
            {
              text: '应用部分',
              link: 'application/pwa',
            },
            {
              text: '存储部分',
              link: 'application/storage',
            },
            {
              text: '后台服务',
              link: 'application/backgroundServices',
            },
            {
              text: '框架',
              link: 'application/frame',
            },
          ],
        },
        {
          text: '源代码(Sources)',
          link: 'sources',
          items: [
            {
              text: '查看文件',
              link: 'sources/viewFile',
            },
            {
              text: '代码段',
              link: 'sources/snippets',
            },
            {
              text: '编辑文件',
              link: 'sources/editFile',
            },
            {
              text: '本地替换',
              link: 'sources/replace',
            },
            {
              text: '断点',
              link: 'sources/break',
            },
            {
              text: '调试',
              link: 'sources/debug',
            },
          ],
        },
        {
          text: '性能(Performance)',
          link: 'performance',
        },
        {
          text: '内存(Memory)',
          link: 'memory',
          items: [{ text: '内存术语', link: 'memory/term' }],
        },
        {
          text: '其他面板',
          collapsed: false,
          items: [
            {
              text: '记录器(Recorder)',
              link: 'recorder',
            },
            {
              text: '渲染(Rendering)',
              link: 'rendering',
              items: [
                {
                  text: '渲染性能问题',
                  link: 'rendering/performance',
                },
                {
                  text: '应用渲染效果',
                  link: 'rendering/effects',
                },
                {
                  text: '模拟 CSS 媒体功能',
                  link: 'rendering/emulate',
                },
              ],
            },
            {
              text: '动画(Animations)',
              link: 'animations',
            },
            {
              text: '覆盖率(Coverage)',
              link: 'coverage',
            },
            {
              text: '开发者资源(Developer Resources)',
              link: 'developer-resources',
            },
            {
              text: '网络状况(Netword conditions)',
              link: 'netword-conditions',
            },
          ],
        },
        {
          text: '其他',
          collapsed: false,
          items: [
            {
              text: '键盘快捷键',
              link: 'shortcuts',
            },
          ],
        },
      ],
    },
  ],
  '/reg/': [
    {
      base: '/reg/',
      items: [
        {
          text: '正则表达式',
          link: 'home',
        },
        {
          text: '元字符',
          link: 'metachar',
        },
        {
          text: '使用正则表达式',
          link: 'use',
        },
      ],
    },
  ],
  '/algo/': [
    {
      base: '/algo/',
      items: [
        {
          text: '算法简介',
          link: 'home',
        },
        {
          text: '字典树(前缀树)',
          link: 'trie',
        },
        { text: '二分查找', link: 'binary-search' },
        {
          text: '单调队列',
          link: 'monotonic_queue',
        },
        {
          text: '图',
          link: 'graph',
          items: [{ text: '拓扑排序', link: 'topological-sort' }],
        },
        {
          text: '链表',
          link: 'linked',
        },
        {
          text: '更多',
          collapsed: false,
          items: [
            { text: '摩尔投票法', link: 'moore-voting' },
            { text: '前缀和', link: 'prefix-sum' },
            { text: '蓄水池抽样', link: 'reservoir-sampling' },
            { text: '辗转相除法', link: 'euclidean-algorithm' },
            { text: '差分数组', link: 'difference-array' }
            ,
          ],
        },
      ],
    },
  ],
  '/ts/': [
    {
      base: '/ts/',
      items: [
        {
          text: '介绍',
          link: 'home',
        },
        {
          text: '模块',
          link: 'modules',
        },
        {
          text: '@types',
          link: 'types',
        },
        {
          text: 'lib:内置声明文件',
          link: 'lib',
        },
        {
          text: '声明文件:.d.ts',
          link: 'declaration',
        },
      ],
    },
  ],
  '/java/annotation/': [
    {
      base: '/java/annotation/',
      items: [
        {
          text: '注解',
          link: 'home',
        },
        {
          text: '使用注解',
          link: 'usage',
        },
        {
          text: '定义注解',
          link: 'define',
        },
        {
          text: '常见注解',
          items: [
            {
              text: '元注解',
              link: 'meta',
            },
            {
              text: '内置注解',
              link: 'builtin',
            },
            {
              text: 'SpringMVC 请求映射',
              link: 'springmvc-mapping',
            },
          ],
        },
      ],
    },
  ],
  '/java/basics/': [
    {
      text: '基础',
      collapsed: false,
      base: '/java/basics/',
      items: [
        {
          text: '定义变量',
          link: 'define-variable',
        },
        {
          text: 'final 常量',
          link: 'final-constant',
        },
        {
          text: '基础数据类型',
          link: 'data-types',
        },
        {
          text: '流程控制',
          link: 'flow-control',
        },
        {
          text: '强制类型转换',
          link: 'type-casting',
        },
      ],
    },
    {
      text: '面向对象',
      collapsed: false,
      base: '/java/basics/',
      items: [
        {
          text: '类的基础',
          link: 'class-basic',
        },
        {
          text: '类的字段',
          link: 'class-fields',
        },
        {
          text: '类的方法',
          link: 'class-methods',
        },
        {
          text: '构造方法',
          link: 'constructor',
        },
        {
          text: '访问权限修饰符',
          link: 'access-modifiers',
        },
        {
          text: '其他修饰符',
          link: 'other-modifiers',
        },
        {
          text: '方法重载',
          link: 'overloading',
        },
        {
          text: '静态字段和静态方法',
          link: 'static',
        },
        {
          text: '类的封装',
          link: 'encapsulation',
        },
        {
          text: '类的继承',
          link: 'inheritance',
        },
        {
          text: '类的多态',
          link: 'polymorphism',
        },
        {
          text: '抽象类',
          link: 'abstract-class',
        },
        {
          text: '接口',
          link: 'interface',
        },
        {
          text: '内部类',
          link: 'inner-class',
        },
        {
          text: 'JavaBean',
          link: 'javabean',
        },
        {
          text: '枚举类',
          link: 'enum',
        },
      ],
    },
    {
      text: '数据类型',
      collapsed: false,
      base: '/java/basics/',
      items: [
        {
          text: '数组类型',
          link: 'array',
        },
        {
          text: 'List 接口',
          link: 'list',
        },
        {
          text: 'Set 接口',
          link: 'set',
        },
        {
          text: 'Map 接口',
          link: 'map',
        },
      ],
    },
    {
      text: '异常处理',
      collapsed: false,
      base: '/java/basics/',
      items: [
        {
          text: '异常简介',
          link: 'exception',
        },
        {
          text: '捕获异常',
          link: 'catch-exception',
        },
        {
          text: '抛出异常',
          link: 'throw-exception',
        },
        {
          text: '自定义异常',
          link: 'custom-exception',
        },
      ],
    },
  ],
  '/java/core/': [
    {
      base: '/java/',
      items: [
        {
          text: '根类 Object',
          link: 'core/object',
        },
        {
          text: '字符串',
          items: [
            {
              text: 'String',
              link: 'core/string',
            },
            {
              text: 'StringBuilder',
              link: 'core/string-builder',
            },
            {
              text: 'StringJoiner',
              link: 'core/string-joiner',
            },
          ],
        },
        {
          text: '数字',
          items: [
            {
              text: 'BigInteger：超大整数',
              link: 'core/big-integer',
            },
            {
              text: 'BigDecimal：高精度浮点数',
              link: 'core/big-decimal',
            },
            {
              text: 'Math：数学运算',
              link: 'core/math',
            },
          ],
        },
        {
          text: '集合',
          link: 'core/collections-overview',
          items: [
            {
              text: 'List：有序列表',
              link: 'core/list',
            },
            {
              text: 'Set：无序集合',
              link: 'core/set',
            },
            {
              text: 'Map：键值对',
              link: 'core/map',
            },
            {
              text: '线程安全的 List/Set/Map',
              link: 'core/concurrent-collections',
            },
            {
              text: 'Collections：集合工具类',
              link: 'core/collections',
            },
            {
              text: 'Arrays：数组工具类',
              link: 'core/arrays',
            },
          ],
        },
        {
          text: '工具类',
          items: [
            {
              text: 'Comparator：比较器',
              link: 'core/comparator',
            },
            {
              text: 'Collectors：Stream 收集器',
              link: 'core/collectors',
            },
          ],
        },
        {
          text: '包装类型',
          link: 'core/wrapper-types',
          items: [
            {
              text: 'Byte',
              link: 'core/byte',
            },
            {
              text: 'Short',
              link: 'core/short',
            },
            {
              text: 'Integer',
              link: 'core/integer',
            },
            {
              text: 'Long',
              link: 'core/long',
            },
            {
              text: 'Float',
              link: 'core/float',
            },
            {
              text: 'Double',
              link: 'core/double',
            },
            {
              text: 'Character',
              link: 'core/character',
            },
            {
              text: 'Boolean',
              link: 'core/boolean',
            },
          ],
        },
        {
          text: '日期和时间',
          link: 'core/date-time',
          items: [
            {
              text: 'LocalTime：本地时间',
              link: 'core/local-time',
            },
            {
              text: 'LocalDate：本地日期',
              link: 'core/local-date',
            },
            {
              text: 'LocalDateTime：本地日期时间',
              link: 'core/local-date-time',
            },
            {
              text: 'ZonedDateTime：带时区的日期时间',
              link: 'core/zoned-date-time',
            },
            {
              text: 'Instant：时间戳',
              link: 'core/instant',
            },
            {
              text: 'ZoneId：时区 ID',
              link: 'core/zone-id',
            },
            {
              text: 'ZoneOffset：时区偏移',
              link: 'core/zone-offset',
            },
            {
              text: 'DateTimeFormatter：格式化器',
              link: 'core/date-time-formatter',
            },
            {
              text: 'Period：日期间隔',
              link: 'core/period',
            },
            {
              text: 'Duration：时间间隔',
              link: 'core/duration',
            },
          ],
        },
        {
          text: '随机数',
          items: [
            {
              text: 'Random：伪随机数',
              link: 'core/random',
            },
            {
              text: 'ThreadLocalRandom：多线程伪随机数',
              link: 'core/thread-local-random',
            },
            {
              text: 'SecureRandom：密码学安全随机数',
              link: 'core/secure-random',
            },
          ],
        },
      ],
    },
  ],
  '/java/functional-programming/': [
    {
      base: '/java/functional-programming/',
      items: [
        {
          text: '函数式编程介绍',
          link: 'home',
        },
        {
          text: 'Lambda 表达式',
          link: 'lambda',
        },
        {
          text: '函数式接口',
          link: 'functional-interface',
        },
        {
          text: '方法引用',
          link: 'method-reference',
        },
      ],
    },
    {
      text: 'Stream',
      collapsed: false,
      base: '/java/functional-programming/',
      items: [
        {
          text: 'Stream 介绍',
          link: 'stream-intro',
        },
        {
          text: '创建 Stream',
          link: 'stream-creation',
        },
        {
          text: '中间操作方法',
          link: 'stream-intermediate',
        },
        {
          text: '终端操作方法',
          link: 'stream-terminal',
        },
      ],
    },
  ],
  '/java/generics/': [
    {
      base: '/java/generics/',
      items: [
        {
          text: '泛型：类型参数化',
          link: 'home',
        },
        {
          text: '使用泛型',
          link: 'usage',
        },
        {
          text: '类型变量的限定',
          link: 'bounded-type',
        },
        {
          text: '编写泛型',
          link: 'implementation',
        },
        {
          text: '类型擦除',
          link: 'type-erasure',
        },
        {
          text: '通配符：extends 和 super',
          link: 'wildcards',
        },
      ],
    },
  ],
  '/java/io/': [
    {
      base: '/java/io/',
      items: [
        {
          text: 'IO 基础介绍',
          link: 'home',
        },
      ],
    },
    {
      text: '文件操作',
      base: '/java/io/',
      items: [
        {
          text: 'File：文件操作',
          link: 'file',
        },
        {
          text: 'Path：路径操作',
          link: 'path',
        },
        {
          text: 'Files：文件工具类',
          link: 'files',
        },
      ],
    },
    {
      text: '字节流',
      base: '/java/io/',
      items: [
        {
          text: 'InputStream：字节输入流',
          link: 'input-stream',
        },
        {
          text: 'OutputStream：字节输出流',
          link: 'output-stream',
        },
        {
          text: 'FilterInputStream：过滤输入流',
          link: 'filter-input-stream',
        },
      ],
    },
    {
      text: '字符流',
      base: '/java/io/',
      items: [
        {
          text: 'Reader：字符输入流',
          link: 'reader',
        },
        {
          text: 'Writer：字符输出流',
          link: 'writer',
        },
      ],
    },
    {
      text: '其他',
      base: '/java/io/',
      items: [
        {
          text: 'Zip：压缩文件操作',
          link: 'zip',
        },
      ],
    },
  ],
  '/java/thread/': [
    {
      base: '/java/thread/',
      items: [
        {
          text: '多线程概述',
          link: 'home',
        },
        {
          text: '线程基础',
          link: 'basics',
        },
        {
          text: 'Thread 类',
          link: 'thread-class',
        },
      ],
    },
    {
      text: '线程同步',
      base: '/java/thread/',
      items: [
        {
          text: '线程同步概述',
          link: 'sync-overview',
        },
        {
          text: '同步方法:synchronized',
          link: 'synchronized',
        },
        {
          text: '可见性保证:volatile',
          link: 'volatile',
        },
        {
          text: '死锁问题',
          link: 'deadlock',
        },
        {
          text: '线程通信:wait/notify',
          link: 'wait-notify',
        },
        {
          text: '锁进阶',
          items: [
            {
              text: '显式锁:Locks',
              link: 'locks',
            },
            {
              text: '精确唤醒:Condition',
              link: 'condition',
            },
          ],
        },
      ],
    },
    {
      text: '并发工具',
      base: '/java/thread/',
      items: [
        {
          text: '线程复用:线程池',
          link: 'thread-pool',
        },
        {
          text: '核心实现:ThreadPoolExecutor',
          link: 'thread-pool-executor',
        },
      ],
    },
    {
      text: '异步编程',
      base: '/java/thread/',
      items: [
        {
          text: '异步结果:Future',
          link: 'future',
        },
        {
          text: '异步编排:CompletableFuture',
          link: 'completable-future',
        },
      ],
    },
  ],
  '/git/': [
    {
      base: '/git/',
      items: [
        {
          text: '介绍',
          link: 'home',
        },
        {
          text: 'Git 基础',
          link: 'basis',
        },
        {
          text: 'Git 分支',
          link: 'branch',
        },
        {
          text: '引用规范',
          link: 'refspec',
        },
        {
          text: 'gitignore',
          link: 'gitignore',
        },
        {
          text: 'hooks',
          link: 'hooks',
        },
        {
          text: '问题',
          link: 'issues',
        },
      ],
    },
    {
      text: 'Git 命令',
      base: '/git/',
      items: [
        {
          text: '设置和配置',
          items: [
            {
              text: '设置和配置项目: git config',
              link: 'git-config',
            },
            {
              text: '显示帮助信息: git help',
              link: 'git-help',
            },
          ],
        },
        {
          text: '获取和创建项目',
          items: [
            {
              text: '初始化项目: git init',
              link: 'git-init',
            },
            {
              text: '克隆项目: git clone',
              link: 'git-clone',
            },
          ],
        },
        {
          text: '基础命令',
          items: [
            {
              text: '显示工作树状态: git status',
              link: 'git-status',
            },
            {
              text: '添加至暂存区: git add',
              link: 'git-add',
            },
            {
              text: '提交修改: git commit',
              link: 'git-commit',
            },
            {
              text: '删除文件: git rm',
              link: 'git-rm',
            },
            {
              text: '移动或重命名: git mv',
              link: 'git-mv',
            },
            {
              text: '恢复文件的状态: git restore',
              link: 'git-restore',
            },
            {
              text: '重置HEAD指针: git reset',
              link: 'git-reset',
            },
          ],
        },
        {
          text: '分支和合并',
          items: [
            {
              text: '操作分支: git branch',
              link: 'git-branch',
            },
            {
              text: '切换分支: git switch',
              link: 'git-switch',
            },
            {
              text: '合并分支: git merge',
              link: 'git-merge',
            },
            {
              text: '标签: git tag',
              link: 'git-tag',
            },
            {
              text: '暂存: git stash',
              link: 'git-stash',
            },
          ],
        },
        {
          text: '共享和更新项目',
          items: [
            {
              text: '管理远程仓库: git remote',
              link: 'git-remote',
            },
            {
              text: '从远程仓库获取信息: git fetch',
              link: 'git-fetch',
            },
            {
              text: '拉取: git pull',
              link: 'git-pull',
            },
            {
              text: '推送: git push',
              link: 'git-push',
            },
          ],
        },
        {
          text: '补丁',
          items: [
            {
              text: '挑拣提交: git cherry-pick',
              link: 'git-cherry-pick',
            },
            {
              text: '还原: git revert',
              link: 'git-revert',
            },
            {
              text: '变基: git rebase',
              link: 'git-rebase',
            },
          ],
        },
        {
          text: '检查与比较',
          items: [
            {
              text: '查看详细信息: git show',
              link: 'git-show',
            },
            {
              text: '查看提交日志: git log',
              link: 'git-log',
            },
          ],
        },
      ],
    },
  ],
};

export default sidebar;
