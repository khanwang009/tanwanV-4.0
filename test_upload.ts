import fs from 'fs';

async function test() {
  const formData = new FormData();
  // Create a 5MB blob
  const buffer = new Uint8Array(5 * 1024 * 1024);
  const blob = new Blob([buffer], { type: 'image/jpeg' });
  formData.append('image', blob as any, 'test.jpg');

  try {
    const res = await fetch('http://localhost:3000/api/upload', {
      method: 'POST',
      body: formData as any
    });
    const text = await res.text();
    console.log('STATUS:', res.status);
    console.log('RESPONSE:', text.substring(0, 100));
  } catch(e: any) {
    console.error('ERROR:', e.message);
  }
}
test();
