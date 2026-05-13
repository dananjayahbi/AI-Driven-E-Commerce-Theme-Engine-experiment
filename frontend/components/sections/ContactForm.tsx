interface ContactFormProps {
  title?: string;
  description?: string;
  fields: string[];
  submit_button_text?: string;
  success_message?: string;
  [key: string]: unknown;
}

const FIELD_LABELS: Record<string, string> = {
  name: 'Full Name',
  email: 'Email Address',
  phone: 'Phone Number',
  subject: 'Subject',
  message: 'Message',
};

export default function ContactForm({
  title,
  description,
  fields = ['name', 'email', 'message'],
  submit_button_text = 'Send Message',
}: ContactFormProps) {
  const validFields = fields.filter(f => Object.keys(FIELD_LABELS).includes(f));

  return (
    <div style={{ padding: '4rem 2rem', backgroundColor: 'var(--theme-background-color)' }}>
      <div className="container" style={{ maxWidth: '640px' }}>
        {title && (
          <h2 style={{ fontSize: '2rem', marginBottom: '1rem', fontFamily: 'var(--theme-heading-font-family)' }}>
            {title}
          </h2>
        )}
        {description && (
          <p style={{ marginBottom: '2rem', opacity: 0.8 }}>{description}</p>
        )}
        <form onSubmit={(e) => e.preventDefault()}>
          {validFields.map((field) => (
            <div key={field} style={{ marginBottom: '1.25rem' }}>
              <label style={{ display: 'block', marginBottom: '0.4rem', fontWeight: '500' }}>
                {FIELD_LABELS[field]}
              </label>
              {field === 'message' ? (
                <textarea
                  rows={5}
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    borderRadius: 'var(--theme-border-radius)',
                    border: '1px solid rgba(0,0,0,0.2)',
                    fontFamily: 'var(--theme-font-family)',
                    resize: 'vertical',
                  }}
                />
              ) : (
                <input
                  type={field === 'email' ? 'email' : field === 'phone' ? 'tel' : 'text'}
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    borderRadius: 'var(--theme-border-radius)',
                    border: '1px solid rgba(0,0,0,0.2)',
                    fontFamily: 'var(--theme-font-family)',
                  }}
                />
              )}
            </div>
          ))}
          <button type="submit" className="btn btn-primary" style={{ marginTop: '0.5rem' }}>
            {submit_button_text}
          </button>
        </form>
      </div>
    </div>
  );
}
