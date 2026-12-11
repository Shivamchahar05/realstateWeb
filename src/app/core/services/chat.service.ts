import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface ChatHome {
  id: string;
  title: string;
  city: string;
  locality: string;
  propertyType: string;
  bhk: number | null;
  priceLabel: string;
  trustScore: number | null;
  path: string;
}

export interface ChatLink {
  label: string;
  path: string;
}

export interface ChatReply {
  reply: string;
  homes: ChatHome[];
  match: 'exact' | 'similar' | 'none';
  links: ChatLink[];
}

@Injectable({ providedIn: 'root' })
export class ChatService {
  private readonly api = inject(ApiService);

  send(messages: ChatMessage[]) {
    return this.api.post<ChatReply>('/chat', {
      messages: messages.slice(-12).map((message) => ({
        role: message.role,
        content: message.content,
      })),
    });
  }
}
