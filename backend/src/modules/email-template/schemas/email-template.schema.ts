import { Schema, Prop, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type EmailTemplateDocument = EmailTemplate & Document;

export enum EmailTemplateType {
  WELCOME_EMPLOYEE = 'WELCOME_EMPLOYEE',
  INTERVIEW_INVITATION = 'INTERVIEW_INVITATION',
  INTERVIEW_REMINDER = 'INTERVIEW_REMINDER',
  REJECTION = 'REJECTION',
  OFFER_LETTER = 'OFFER_LETTER',
  RE_ENGAGEMENT_INVITATION = 'RE_ENGAGEMENT_INVITATION',
  FORGOT_PASSWORD_LINK = 'FORGOT_PASSWORD_LINK',
  FORGOT_PASSWORD_OTP = 'FORGOT_PASSWORD_OTP',
  EMAIL_VERIFICATION = 'EMAIL_VERIFICATION',
}

@Schema({ timestamps: true })
export class EmailTemplate {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true, enum: EmailTemplateType, index: true })
  type: EmailTemplateType;

  @Prop({ required: true })
  subject: string;

  @Prop({ required: true })
  body: string;

  @Prop({ type: [String], default: [] })
  placeholders: string[];
}

export const EmailTemplateSchema =
  SchemaFactory.createForClass(EmailTemplate);
