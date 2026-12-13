// 初始书架为空：作品由用户通过「新建作品」或导入创建
export const novels = []
export const essays = []

// 示例正文：保留给「示例作品」兜底使用，当前书架为空时不会出现
export const manuscript = {
  title: '未命名作品',
  genre: '未分类',
  words: '0 字',
  editedAt: '刚刚',
  chapterNo: 1,
  chapterTitle: '第 1 章',
  paragraphs: ['', '', ''],
  quote: ''
}
