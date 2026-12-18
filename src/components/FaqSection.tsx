import { useState } from 'react';
import { useRevealOnScroll } from '../hooks/useRevealOnScroll';

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

const HEADING_TEXT = 'FAQ';

const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-zeno',
    question: 'How do I talk to @Zeno AI and play chat games?',
    answer:
      'Tag @zeno <your question?> (ending with a "?") or run /ai <question?> inside the Plato group chat for smart AI replies. Use /help to browse all 51 active commands, 7 live in-chat mini-games (/trivia, /hangman, /scramble, /decode, /wordchain), 15 native Plato stickers, and fun social commands.',
  },
  {
    id: 'faq-claims',
    question: 'How do prize claims and the winners list work?',
    answer:
      'After tournaments or group events finish, check the Winners list on the Arena page to find your name and prize. Simply add the assigned staff member listed for your reward on Plato and claim your prize directly.',
  },
  {
    id: 'faq-events',
    question: 'How often do we host an event?',
    answer:
      'We host a giveaway (GA) once every week, along with our biggest themed tournament once per month packed with intense matches and major prize pools.',
  },
  {
    id: 'faq-leaderboard',
    question: 'How does the leaderboard work?',
    answer:
      'Every message you send and every game or mini-game you play in the Nova Blaze Plato group chat earns XP tracked live by @Zeno. Stay active, win rounds, and climb the ranks — view your current rank and the top players anytime on the Leaderboard page.',
  },
];

export function FaqSection() {
  const { ref, isVisible } = useRevealOnScroll<HTMLElement>({
    threshold: 0.22,
    rootMargin: '0px 0px -8% 0px',
  });

  const [openId, setOpenId] = useState<string | null>(null);

  const toggleItem = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section
      id="faq"
      ref={ref}
      className={`nova-faq${isVisible ? ' nova-faq--visible' : ''}`}
      aria-label="Frequently Asked Questions"
    >
      <div className="nova-faq-inner">
        <div className="nova-faq-header">
          <span className="nova-faq-line" aria-hidden="true" />
          <h2 className="nova-faq-heading" aria-label={HEADING_TEXT}>
            {HEADING_TEXT.split('').map((char, idx) => (
              <span key={`${char}-${idx}`} className="nova-faq-char-mask" aria-hidden="true">
                <span
                  className="nova-faq-char"
                  style={{ transitionDelay: `${(0.42 + idx * 0.055).toFixed(3)}s` }}
                >
                  {char}
                </span>
              </span>
            ))}
          </h2>
        </div>

        <div className="nova-faq-list">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openId === item.id;
            const panelId = `${item.id}-panel`;
            const triggerId = `${item.id}-trigger`;

            return (
              <div
                key={item.id}
                className={`nova-faq-item${isOpen ? ' is-open' : ''}`}
                style={{ transitionDelay: `${(0.72 + idx * 0.14).toFixed(2)}s` }}
              >
                <button
                  id={triggerId}
                  type="button"
                  className="nova-faq-trigger"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => toggleItem(item.id)}
                >
                  <span className="nova-faq-qgroup">
                    <span className="nova-faq-num" aria-hidden="true">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="nova-faq-question">{item.question}</span>
                  </span>
                  <span className="nova-faq-toggle" aria-hidden="true">
                    <span className="nova-faq-bar nova-faq-bar--h" />
                    <span className="nova-faq-bar nova-faq-bar--v" />
                  </span>
                </button>

                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={triggerId}
                  className="nova-faq-panel"
                >
                  <div className="nova-faq-panel-inner">
                    <p className="nova-faq-answer">{item.answer}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
