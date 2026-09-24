const fs = require('fs');
const officeParser = require('officeparser');
const mammoth = require('mammoth');

async function main() {
  const filePath = process.argv[2];
  if (!filePath || !fs.existsSync(filePath)) {
    console.error('File not found');
    process.exit(1);
  }

  const ext = filePath.toLowerCase().split('.').pop();

  if (ext === 'docx') {
    try {
      const buf = fs.readFileSync(filePath);
      const res = await mammoth.extractRawText({ buffer: buf });
      process.stdout.write(res.value || '');
      return;
    } catch {}
  }
  if (['txt', 'md', 'rtf', 'csv'].includes(ext)) {
    const buf = fs.readFileSync(filePath);
    process.stdout.write(buf.toString('utf-8'));
    return;
  }

  // Use file path directly for PDF, PPTX, PPT, DOC
  officeParser.parseOffice(filePath, (data, err) => {
    if (err) {
      console.error(err);
      process.exit(1);
    }
    const text = data?.to?.text ? data.to.text() : Array.isArray(data?.content) ? data.content.map(c => c.text).join('\n') : String(data || '');
    process.stdout.write(text);
  });
}

main();