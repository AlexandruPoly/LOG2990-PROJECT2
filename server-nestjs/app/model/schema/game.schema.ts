import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema()
export class Game extends Document {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  mapSize: string;

  @Prop({ required: true })
  gameMode: string;

  @Prop({ required: true })
  lastModified: string;

  @Prop({ default: true })
  isVisible: boolean;

  @Prop()
  imageUrl: string;

  @Prop({ required: true })
  description: string;
}

export const GameSchema = SchemaFactory.createForClass(Game);
