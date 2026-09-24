const fs = require('fs');
const path = require('path');
const xlsx = require('xlsx');
const AdmZip = require('adm-zip');

async function runTests() {
  console.log('=== STARTING EXAMPULSE UPLOAD TEST SUITE ===\n');

  // Test 1: GET /api/upload configuration check
  console.log('--- Test 1: GET /api/upload ---');
  const getRes = await fetch('http://localhost:3000/api/upload');
  const getConfig = await getRes.json();
  console.log('GET /api/upload status:', getRes.status);
  console.log('Storage provider:', getConfig.storageProvider);
  console.log('Allowed extensions count:', getConfig.allowedExtensions?.length);
  if (getRes.status !== 200) throw new Error('GET /api/upload failed');
  console.log('✓ Test 1 Passed\n');

  // Helper to POST FormData
  async function postFiles(files) {
    const formData = new FormData();
    for (const f of files) {
      const blob = new Blob([f.buffer], { type: f.mime || 'application/octet-stream' });
      formData.append('files', blob, f.name);
    }
    const res = await fetch('http://localhost:3000/api/upload', {
      method: 'POST',
      body: formData,
    });
    const data = await res.json();
    return { status: res.status, data };
  }

  // Test 2: PDF Upload
  console.log('--- Test 2: PDF Upload ---');
  const samplePdf = '%PDF-1.4\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R >>\nendobj\n4 0 obj\n<< /Length 44 >>\nstream\nBT /F1 12 Tf 100 700 Td (GTU Diploma IT Exam Notes) Tj ET\nendstream\nendobj\nxref\n0 5\n0000000000 65535 f \n0000000009 00000 n \n0000000058 00000 n \n0000000115 00000 n \n0000000206 00000 n \ntrailer\n<< /Size 5 /Root 1 0 R >>\nstartxref\n300\n%%EOF';
  const pdfRes = await postFiles([{ name: 'ai_syllabus.pdf', buffer: Buffer.from(samplePdf), mime: 'application/pdf' }]);
  console.log('PDF upload status:', pdfRes.status);
  console.log('PDF result message:', pdfRes.data.message);
  console.log('PDF extracted word count:', pdfRes.data.files?.[0]?.wordCount);
  if (pdfRes.status !== 200 || !pdfRes.data.success) throw new Error('PDF upload failed');
  console.log('✓ Test 2 Passed\n');

  // Test 3: TXT / CSV Upload
  console.log('--- Test 3: TXT & CSV Upload ---');
  const txtContent = 'Chapter 1: Machine Learning Basics\nSupervised vs Unsupervised Learning\nLinear Regression, Classification';
  const csvContent = 'Topic,Marks,Difficulty\nNeural Networks,7,Hard\nSVM,4,Medium\nDecision Trees,3,Easy';
  const textRes = await postFiles([
    { name: 'unit1_notes.txt', buffer: Buffer.from(txtContent), mime: 'text/plain' },
    { name: 'marks_breakdown.csv', buffer: Buffer.from(csvContent), mime: 'text/csv' }
  ]);
  console.log('TXT/CSV status:', textRes.status);
  console.log('Files uploaded:', textRes.data.files?.length);
  if (textRes.status !== 200) throw new Error('TXT/CSV upload failed');
  console.log('✓ Test 3 Passed\n');

  // Test 4: XLS / XLSX Upload
  console.log('--- Test 4: XLSX Upload ---');
  const wb = xlsx.utils.book_new();
  const ws = xlsx.utils.aoa_to_sheet([
    ['Subject', 'Question', 'Yield'],
    ['AI Product Design', 'Explain 4 core AI components', '7 Marks Frequent'],
    ['AI Product Design', 'Difference between AI Tool and Product', '3 Marks']
  ]);
  xlsx.utils.book_append_sheet(wb, ws, 'GTU_Yield');
  const xlsxBuf = xlsx.write(wb, { type: 'buffer', bookType: 'xlsx' });
  const xlsxRes = await postFiles([{ name: 'gtu_questions.xlsx', buffer: xlsxBuf, mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }]);
  console.log('XLSX status:', xlsxRes.status);
  console.log('XLSX wordCount:', xlsxRes.data.files?.[0]?.wordCount);
  if (xlsxRes.status !== 200) throw new Error('XLSX upload failed');
  console.log('✓ Test 4 Passed\n');

  // Test 5: ZIP Upload
  console.log('--- Test 5: ZIP Upload ---');
  const zip = new AdmZip();
  zip.addFile('notes_unit1.txt', Buffer.from('Unit 1 Notes: Artificial Intelligence & GTU syllabus'));
  zip.addFile('formula_sheet.txt', Buffer.from('Formula: Accuracy = (TP + TN) / (TP + TN + FP + FN)'));
  const zipBuf = zip.toBuffer();
  const zipRes = await postFiles([{ name: 'course_pack.zip', buffer: zipBuf, mime: 'application/zip' }]);
  console.log('ZIP status:', zipRes.status);
  console.log('ZIP extracted words:', zipRes.data.files?.[0]?.wordCount);
  if (zipRes.status !== 200) throw new Error('ZIP upload failed');
  console.log('✓ Test 5 Passed\n');

  // Test 6: PNG & JPG Images Upload (1 to 4 images)
  console.log('--- Test 6: Exactly 4 Images Upload ---');
  const png1x1 = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
  const jpg1x1 = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01, 0x01, 0x01, 0x00, 0x48, 0x00, 0x48, 0x00, 0x00, 0xff, 0xdb, 0x00, 0x43, 0x00, 0x08, 0x06, 0x06, 0x07, 0x06, 0x05, 0x08, 0x07, 0x07, 0x07, 0x09, 0x09, 0x08, 0x0a, 0x0c, 0x14, 0x0d, 0x0c, 0x0b, 0x0b, 0x0c, 0x19, 0x12, 0x13, 0x0f, 0x14, 0x1d, 0x1a, 0x1f, 0x1e, 0x1d, 0x1a, 0x1c, 0x1c, 0x20, 0x24, 0x2e, 0x27, 0x20, 0x22, 0x2c, 0x23, 0x1c, 0x1c, 0x28, 0x37, 0x29, 0x2c, 0x30, 0x31, 0x34, 0x34, 0x34, 0x1f, 0x27, 0x39, 0x3d, 0x38, 0x32, 0x3c, 0x2e, 0x33, 0x34, 0x32, 0xff, 0xc0, 0x00, 0x0b, 0x08, 0x00, 0x01, 0x00, 0x01, 0x01, 0x01, 0x11, 0x00, 0xff, 0xc4, 0x00, 0x1f, 0x00, 0x00, 0x01, 0x05, 0x01, 0x01, 0x01, 0x01, 0x01, 0x01, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x01, 0x02, 0x03, 0x04, 0x05, 0x06, 0x07, 0x08, 0x09, 0x0a, 0x0b, 0xff, 0xda, 0x00, 0x08, 0x01, 0x01, 0x00, 0x00, 0x3f, 0x00, 0xbf, 0x80, 0xff, 0xd9]);

  const fourImagesRes = await postFiles([
    { name: 'diagram1.png', buffer: png1x1, mime: 'image/png' },
    { name: 'diagram2.png', buffer: png1x1, mime: 'image/png' },
    { name: 'whiteboard.jpg', buffer: jpg1x1, mime: 'image/jpeg' },
    { name: 'slides_photo.jpg', buffer: jpg1x1, mime: 'image/jpeg' }
  ]);
  console.log('4 Images upload status:', fourImagesRes.status);
  console.log('4 Images count:', fourImagesRes.data.files?.length);
  if (fourImagesRes.status !== 200 || fourImagesRes.data.files?.length !== 4) throw new Error('4 Images upload failed');
  console.log('✓ Test 6 Passed\n');

  // Test 7: 5 Images Upload — MUST BE BLOCKED
  console.log('--- Test 7: 5 Images Upload (MUST BE BLOCKED) ---');
  const fiveImagesRes = await postFiles([
    { name: 'img1.png', buffer: png1x1, mime: 'image/png' },
    { name: 'img2.png', buffer: png1x1, mime: 'image/png' },
    { name: 'img3.png', buffer: png1x1, mime: 'image/png' },
    { name: 'img4.png', buffer: png1x1, mime: 'image/png' },
    { name: 'img5.png', buffer: png1x1, mime: 'image/png' },
  ]);
  console.log('5 Images status:', fiveImagesRes.status);
  console.log('5 Images error message:', fiveImagesRes.data.error);
  if (fiveImagesRes.status !== 400 || fiveImagesRes.data.error !== 'You can upload a maximum of 4 images at a time.') {
    throw new Error('5 images should be blocked with exact error message!');
  }
  console.log('✓ Test 7 Passed: Successfully blocked 5 images with exact error message\n');

  // Test 8: Block Unsupported File Type (e.g. .exe or script)
  console.log('--- Test 8: Block Unsupported File Type ---');
  const badRes = await postFiles([
    { name: 'malware.exe', buffer: Buffer.from('MZ...executable payload'), mime: 'application/octet-stream' }
  ]);
  console.log('Bad file status:', badRes.status);
  console.log('Bad file error:', badRes.data.error);
  if (badRes.status !== 400 || badRes.data.error !== 'File type is not supported.') {
    throw new Error('Dangerous file was not properly rejected!');
  }
  console.log('✓ Test 8 Passed: Successfully rejected unsupported file\n');

  // Test 9: Block Disguised Executable (MZ header inside .pdf)
  console.log('--- Test 9: Block Disguised Executable (MZ header in .pdf) ---');
  const fakePdf = Buffer.concat([Buffer.from([0x4d, 0x5a]), Buffer.from('disguised_exe')]);
  const fakeRes = await postFiles([
    { name: 'fake.pdf', buffer: fakePdf, mime: 'application/pdf' }
  ]);
  console.log('Disguised file status:', fakeRes.status);
  console.log('Disguised file error:', fakeRes.data.error);
  if (fakeRes.status !== 400) throw new Error('Disguised file was not blocked!');
  console.log('✓ Test 9 Passed: Successfully blocked disguised executable\n');

  // Test 10: File Size Exceeded Limit
  console.log('--- Test 10: File Size Exceeded Limit (> 10MB for image) ---');
  const oversizedBuf = Buffer.alloc(11 * 1024 * 1024, 0); // 11MB
  oversizedBuf[0] = 0x89; oversizedBuf[1] = 0x50; oversizedBuf[2] = 0x4e; oversizedBuf[3] = 0x47;
  oversizedBuf[4] = 0x0d; oversizedBuf[5] = 0x0a; oversizedBuf[6] = 0x1a; oversizedBuf[7] = 0x0a;
  const oversizedRes = await postFiles([
    { name: 'oversized_diagram.png', buffer: oversizedBuf, mime: 'image/png' }
  ]);
  console.log('Oversized status:', oversizedRes.status);
  console.log('Oversized error:', oversizedRes.data.error);
  if (oversizedRes.status !== 400 || !oversizedRes.data.error.includes('File is too large')) {
    throw new Error('Oversized file was not blocked!');
  }
  console.log('✓ Test 10 Passed: Successfully rejected oversized file\n');

  console.log('====================================================');
  console.log('🎉 ALL 10 TESTS PASSED WITH 100% SUCCESS!');
  console.log('====================================================');
}

runTests().catch((err) => {
  console.error('Test Suite Failed:', err);
  process.exit(1);
});
