import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ChatHome, ChatLink, ChatMessage, ChatService } from '../../core/services/chat.service';

interface Turn {
  role: 'user' | 'assistant';
  content: string;
  homes: ChatHome[];
  links: ChatLink[];
  match: 'exact' | 'similar' | 'none' | null;
}

@Component({
  selector: 'app-chat-widget',
  imports: [RouterLink],
  templateUrl: './chat-widget.component.html',
  styleUrl: './chat-widget.component.scss',
})
export class ChatWidgetComponent {
  private readonly chat = inject(ChatService);

  readonly open = signal(false);
  readonly nudge = signal(true);
  readonly sending = signal(false);
  readonly error = signal<string | null>(null);
  readonly draft = signal('');
  readonly turns = signal<Turn[]>([]);

  readonly prompts = [
    '2 BHK in Gurgaon under 1 Cr',
    'What does verified mean?',
    'Flats in Noida under 80 lakh',
  ];

  toggle(): void {
    this.open.update((value) => !value);
  }

  hideNudge(event: Event): void {
    event.stopPropagation();
    this.nudge.set(false);
  }

  close(): void {
    this.open.set(false);
  }

  usePrompt(text: string): void {
    this.draft.set(text);
    this.submit();
  }

  onDraft(event: Event): void {
    const target = event.target;
    if (target instanceof HTMLTextAreaElement) this.draft.set(target.value);
  }

  onSubmit(event: Event): void {
    event.preventDefault();
    this.submit();
  }

  submit(): void {
    const content = this.draft().trim();
    if (!content || this.sending()) return;

    const history: ChatMessage[] = this.turns().map((turn) => ({
      role: turn.role,
      content: turn.content,
    }));
    history.push({ role: 'user', content });

    this.turns.update((list) => [
      ...list,
      { role: 'user', content, homes: [], links: [], match: null },
    ]);
    this.draft.set('');
    this.error.set(null);
    this.sending.set(true);

    this.chat.send(history).subscribe({
      next: (reply) => {
        this.turns.update((list) => [
          ...list,
          {
            role: 'assistant',
            content: reply.reply,
            homes: reply.homes ?? [],
            links: reply.links ?? [],
            match: reply.match,
          },
        ]);
        this.sending.set(false);
      },
      error: (err) => {
        this.error.set(err?.error?.error?.message ?? 'Abhi reply nahi ja paya. Ek baar phir bhej do.');
        this.sending.set(false);
      },
    });
  }

  onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.submit();
    }
  }
}
