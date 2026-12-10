import type { Attachment, Context, Source } from './types.ts';
const contents = new Map<string, string>();
function file(name: string, content: string): Attachment {
  const token = 'demo-' + contents.size;
  contents.set(token, content);
  return { name, token, size: new TextEncoder().encode(content).length, type: 'text/plain' };
}
// Keep the original single attachment column so existing tests and demos stay intact,
// add three named columns to demonstrate "name by column header" mode,
// and a single-select column "类别" (A/B/C) to demonstrate filter-by-column.
const demoRows = [
  { id: 'demo-1', name: '张三', group: '计算机学院', category: 'A', cells: [
    { fieldId: 'attachments', fieldName: '申请材料', attachments: [file('申请书.txt', '这是张三的演示申请书。\n'), file('补充材料.txt', '这是张三的补充材料。\n')] },
    { fieldId: 'photo', fieldName: '一寸蓝底照片', attachments: [file('photo1.jpg', '张三照片示例\n')] },
    { fieldId: 'cert', fieldName: '证书原件', attachments: [file('cert_scan.pdf', '张三证书示例\n')] },
    { fieldId: 'exam', fieldName: '考试截图', attachments: [file('screen.png', '张三考试截图示例\n')] },
  ] },
  { id: 'demo-2', name: '李四', group: '计算机学院', category: 'B', cells: [
    { fieldId: 'attachments', fieldName: '申请材料', attachments: [file('申请书.txt', '这是李四的演示申请书。\n')] },
    { fieldId: 'photo', fieldName: '一寸蓝底照片', attachments: [file('photo2.jpg', '李四照片示例\n')] },
    { fieldId: 'cert', fieldName: '证书原件', attachments: [file('cert_li.pdf', '李四证书示例\n')] },
  ] },
  { id: 'demo-3', name: '王五', group: '自动化学院', category: 'C', cells: [
    { fieldId: 'attachments', fieldName: '申请材料', attachments: [file('申请书.txt', '这是王五的演示申请书。\n')] },
    { fieldId: 'photo', fieldName: '一寸蓝底照片', attachments: [file('photo3.jpg', '王五照片示例\n'), file('photo3b.jpg', '王五照片2示例\n')] },
    { fieldId: 'exam', fieldName: '考试截图', attachments: [file('screen_wang.png', '王五考试截图示例\n')] },
  ] },
];
const context: Context = { tableId: 'demo', tableName: '学生材料 · 示例数据', viewId: 'view-demo', tables: [{ id: 'demo', name: '学生材料 · 示例数据' }],
  views: [{ id: 'view-demo', name: '全部学生' }], fields: [
    { id: 'name', name: '姓名', attachment: false, primary: true },
    { id: 'group', name: '学院', attachment: false },
    { id: 'category', name: '类别', attachment: false, selectType: 'single', options: ['A', 'B', 'C'] },
    { id: 'attachments', name: '申请材料', attachment: true },
    { id: 'photo', name: '一寸蓝底照片', attachment: true },
    { id: 'cert', name: '证书原件', attachment: true },
    { id: 'exam', name: '考试截图', attachment: true },
  ] };
export function demoSource(): Source {
  return { async context() { return context; }, async pick() { return ['demo-1', 'demo-3']; },
    async rows(options, signal, progress) {
      signal.throwIfAborted();
      const rows = options.scope === 'picked' ? demoRows.filter(row => options.recordIds.includes(row.id)) : demoRows;
      progress(rows.length);
      return rows.map(row => ({ id: row.id, nameValues: { name: row.name, group: row.group },
        group: options.groupFieldId === 'name' ? row.name : row.group,
        filterValues: options.filterFieldId === 'category' ? [row.category] : [],
        cells: row.cells.filter(cell => options.attachmentFieldIds.includes(cell.fieldId)) }));
    },
    async url(item) { return 'data:text/plain;charset=utf-8,' + encodeURIComponent(contents.get(item.attachment.token)!); },
  };
}
