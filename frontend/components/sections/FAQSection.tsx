'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

interface FAQItem {
  question: string;
  answer: string;
}

interface FAQSectionProps {
  title?: string;
  subtitle?: string;
  items?: FAQItem[];
  columns?: 1 | 2;
  background_color?: string;
  accent_color?: string;
}

export default function FAQSection({
  title = 'Frequently Asked Questions',
  subtitle = '',
  items = [],
  columns = 1,
  background_color = '#ffffff',
  accent_color = '#6366f1',
}: FAQSectionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const toggle = (i: number) => setOpenIndex(openIndex === i ? null : i);

  const defaultItems: FAQItem[] = items.length > 0 ? items : [
    { question: 'What is your return policy?', answer: 'We offer a 30-day hassle-free return policy. Items must be unused and in original packaging.' },
    { question: 'How long does shipping take?', answer: 'Standard shipping takes 3–5 business days. Express shipping (1–2 days) is available at checkout.' },
    { question: 'Do you offer international shipping?', answer: 'Yes, we ship to over 50 countries. International orders typically arrive within 7–14 business days.' },
    { question: 'How can I track my order?', answer: 'Once your order ships, you will receive a tracking number via email. Use it on our tracking page or the carrier website.' },
    { question: 'Can I change or cancel my order?', answer: 'Orders can be modified or cancelled within 2 hours of placement. Contact our support team immediately if needed.' },
  ];

  return (
    <section style={{ background: background_color, padding: '64px 0' }}>
      <div style={{ maxWidth: 800, margin: '0 auto', padding: '0 24px' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <h2 style={{ fontSize: 32, fontWeight: 700, color: '#111827', margin: 0 }}>{title}</h2>
          {subtitle && (
            <p style={{ fontSize: 16, color: '#6b7280', marginTop: 12, maxWidth: 560, marginLeft: 'auto', marginRight: 'auto' }}>
              {subtitle}
            </p>
          )}
        </div>

        {/* FAQ Items */}
        <div style={{
          display: columns === 2 ? 'grid' : 'block',
          gridTemplateColumns: columns === 2 ? '1fr 1fr' : undefined,
          gap: columns === 2 ? 16 : undefined,
        }}>
          {defaultItems.map((item, i) => (
            <div
              key={i}
              style={{
                border: `1px solid ${openIndex === i ? accent_color : '#e5e7eb'}`,
                borderRadius: 8,
                marginBottom: columns === 1 ? 8 : 0,
                overflow: 'hidden',
                transition: 'border-color 0.2s',
              }}
            >
              <button
                onClick={() => toggle(i)}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '18px 20px',
                  background: openIndex === i ? `${accent_color}08` : '#fff',
                  border: 'none',
                  cursor: 'pointer',
                  textAlign: 'left',
                  gap: 12,
                  transition: 'background 0.2s',
                }}
              >
                <span style={{ fontSize: 15, fontWeight: 600, color: '#111827', lineHeight: 1.4 }}>
                  {item.question}
                </span>
                <ChevronDown
                  style={{
                    width: 18,
                    height: 18,
                    color: accent_color,
                    flexShrink: 0,
                    transform: openIndex === i ? 'rotate(180deg)' : 'rotate(0deg)',
                    transition: 'transform 0.2s',
                  }}
                />
              </button>
              {openIndex === i && (
                <div
                  style={{
                    padding: '0 20px 18px',
                    fontSize: 15,
                    color: '#4b5563',
                    lineHeight: 1.7,
                    background: `${accent_color}05`,
                  }}
                >
                  {item.answer}
                </div>
              )}
            </div>
          ))}
        </div>

        {defaultItems.length === 0 && (
          <p style={{ textAlign: 'center', color: '#9ca3af', fontSize: 14 }}>
            No FAQ items configured.
          </p>
        )}
      </div>
    </section>
  );
}
