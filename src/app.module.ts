import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { SupabaseService } from './supabase.service';
import { CloudinaryService } from './cloudinary.service';
import { CategoriasModule } from './categorias/categorias.module';
import { DocumentosModule } from './documentos/documentos.module';
import { AuthModule } from './auth/auth.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    MongooseModule.forRoot(process.env.MONGODB_URI || ''),
    CategoriasModule,
    DocumentosModule,
    AuthModule,
  ],
  controllers: [AppController],
  providers: [AppService, SupabaseService, CloudinaryService],
})
export class AppModule {}
