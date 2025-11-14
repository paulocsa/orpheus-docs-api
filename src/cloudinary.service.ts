import { Injectable } from '@nestjs/common';
import { v2 as cloudinary, UploadApiResponse } from 'cloudinary';
import { Readable } from 'stream';

@Injectable()
export class CloudinaryService {
  constructor() {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
    });
  }

  async uploadPdf(
    buffer: Buffer,
    filename: string,
  ): Promise<UploadApiResponse> {
    return new Promise((resolve, reject) => {
      const uniqueId = Date.now();
      const publicId = filename.replace(/\.[^/.]+$/, '') + '-' + uniqueId;
      console.log('[Cloudinary] Iniciando upload:', { filename, publicId });
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          resource_type: 'auto',
          folder: 'documentos',
          public_id: publicId,
          format: 'pdf',
        },
        (error, result) => {
          if (error) {
            console.error('[Cloudinary] Erro no upload:', error);
            return reject(
              new Error(
                typeof error === 'string'
                  ? error
                  : error?.message ||
                    'Erro desconhecido no upload do Cloudinary',
              ),
            );
          }
          if (!result) {
            console.error('[Cloudinary] Upload falhou, resultado indefinido.');
            return reject(new Error('Upload falhou, resultado indefinido.'));
          }
          console.log('[Cloudinary] Upload concluído:', result.secure_url);
          resolve(result);
        },
      );
      Readable.from(buffer).pipe(uploadStream);
    });
  }
}
