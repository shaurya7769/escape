const multer = require('multer');
const { createClient } = require('@supabase/supabase-js');
const crypto = require('crypto');
const path = require('path');

// Configure Supabase Client
const supabaseUrl = process.env.SUPABASE_URL || 'https://wrwvrzqrlepprtqqkdex.supabase.co';
const supabaseKey = process.env.SUPABASE_ANON_KEY || 'dummy_key';
const supabase = createClient(supabaseUrl, supabaseKey);

// Use Memory Storage for Multer so we can stream it to Supabase directly
const storage = multer.memoryStorage();
const upload = multer({ 
  storage,
  limits: {
    fileSize: 15 * 1024 * 1024, // 15MB limit
  }
});

const uploadToSupabase = async (file) => {
  if (!process.env.SUPABASE_ANON_KEY) {
    console.warn('\n⚠️ WARNING: SUPABASE_ANON_KEY not set. Cannot upload file permanently.');
    console.warn('Returning dummy string for mock upload testing.\n');
    return `https://dummyimage.com/600x400/000/fff&text=${encodeURIComponent(file.originalname)}`;
  }

  const ext = path.extname(file.originalname);
  const randomName = crypto.randomBytes(16).toString('hex');
  const fileName = `${Date.now()}-${randomName}${ext}`;

  const { data, error } = await supabase.storage
    .from('skate-media')
    .upload(fileName, file.buffer, {
      contentType: file.mimetype,
      cacheControl: '3600',
      upsert: false
    });

  if (error) {
    console.error('Supabase upload error:', error);
    throw new Error('Failed to upload file to storage bucket.');
  }

  // Get public URL
  const { data: { publicUrl } } = supabase.storage
    .from('skate-media')
    .getPublicUrl(fileName);

  return publicUrl;
};

module.exports = {
  upload,
  uploadToSupabase
};
