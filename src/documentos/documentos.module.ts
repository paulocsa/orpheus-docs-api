import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Documento, DocumentoSchema } from './documentos.schema';
import { DocumentosService } from './documentos.service';
import { DocumentosController } from './documentos.controller';
import { CloudinaryService } from '../cloudinary.service';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Documento.name, schema: DocumentoSchema },
    ]),
    AuthModule,
  ],
  controllers: [DocumentosController],
  providers: [DocumentosService, CloudinaryService],
  exports: [DocumentosService],
})
export class DocumentosModule {}
