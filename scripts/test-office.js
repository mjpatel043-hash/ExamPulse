const fs = require('fs');
const path = require('path');
const xlsx = require('xlsx');
const AdmZip = require('adm-zip');

async function testDocxAndPptx() {
  console.log('--- Testing DOCX and PPTX extraction ---');

  // Create minimal DOCX
  const docxZip = new AdmZip();
  docxZip.addFile(
    'word/document.xml',
    Buffer.from(
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:r><w:t>Unit 2: Software Engineering and AI Product Design GTU Notes</w:t></w:r></w:p></w:body></w:document>'
    )
  );
  docxZip.addFile(
    '[Content_Types].xml',
    Buffer.from(
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>'
    )
  );
  const docxBuf = docxZip.toBuffer();

  // Create minimal PPTX
  const pptxZip = new AdmZip();
  pptxZip.addFile(
    'ppt/slides/slide1.xml',
    Buffer.from(
      '<?xml version="1.0" encoding="UTF-8"?><p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"><p:cSld><p:spTree><p:sp><p:txBody><a:p><a:r><a:t>GTU Slide 1: Deep Learning Fundamentals</a:t></a:r></a:p></p:txBody></p:sp></p:spTree></p:cSld></p:sld>'
    )
  );
  const pptxBuf = pptxZip.toBuffer();

  const formData = new FormData();
  formData.append('files', new Blob([docxBuf], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }), 'chapter2.docx');
  formData.append('files', new Blob([pptxBuf], { type: 'application/vnd.openxmlformats-officedocument.presentationml.presentation' }), 'lecture_slides.pptx');

  const res = await fetch('http://localhost:3000/api/upload', {
    method: 'POST',
    body: formData,
  });
  const data = await res.json();
  console.log('DOCX/PPTX status:', res.status);
  console.log('Files returned:', data.files?.length);
  for (const f of data.files || []) {
    console.log(`- ${f.name} (${f.type}): ${f.wordCount} words extracted. Preview: "${f.extractedText?.slice(0, 50)}..."`);
  }
  if (res.status !== 200 || data.files?.length !== 2) throw new Error('DOCX/PPTX test failed');
  console.log('✓ DOCX & PPTX tests passed with flying colors!');
}

testDocxAndPptx().catch(console.error);
