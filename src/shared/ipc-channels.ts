// IPC 通道常量
export const IPC = {
  // 窗口
  WINDOW_MINIMIZE: 'window:minimize',
  WINDOW_MAXIMIZE: 'window:maximize',
  WINDOW_CLOSE: 'window:close',
  WINDOW_TOGGLE: 'window:toggle',

  // 索引管理
  INDEX_ADD_FOLDER: 'index:add-folder',
  INDEX_REMOVE_FOLDER: 'index:remove-folder',
  INDEX_LIST_FOLDERS: 'index:list-folders',
  INDEX_START: 'index:start',
  INDEX_STOP: 'index:stop',
  INDEX_REBUILD: 'index:rebuild',
  INDEX_STATUS: 'index:status',
  INDEX_STATS: 'index:stats',
  INDEX_PROGRESS: 'index:progress',

  // 排除规则
  EXCLUDE_LIST: 'exclude:list',
  EXCLUDE_ADD: 'exclude:add',
  EXCLUDE_REMOVE: 'exclude:remove',

  // 搜索
  SEARCH_QUERY: 'search:query',
  SEARCH_GET_CONTENT: 'search:get-content',

  // 标签
  TAG_LIST: 'tag:list',
  TAG_CREATE: 'tag:create',
  TAG_DELETE: 'tag:delete',
  TAG_ASSIGN: 'tag:assign',
  TAG_UNASSIGN: 'tag:unassign',
  TAG_GET_DOCS: 'tag:get-docs',

  // 收藏
  FAVORITE_LIST: 'favorite:list',
  FAVORITE_ADD: 'favorite:add',
  FAVORITE_REMOVE: 'favorite:remove',
  FAVORITE_CHECK: 'favorite:check',

  // 最近打开
  RECENT_LIST: 'recent:list',
  RECENT_ADD: 'recent:add',
  RECENT_CLEAR: 'recent:clear',

  // 设置
  SETTINGS_GET: 'settings:get',
  SETTINGS_SET: 'settings:set',

  // 系统
  SHELL_OPEN_PATH: 'shell:open-path',
  SHELL_SHOW_IN_FOLDER: 'shell:show-in-folder',
  APP_QUIT: 'app:quit',
} as const

export type IpcChannel = typeof IPC[keyof typeof IPC]
