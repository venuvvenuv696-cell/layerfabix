import React from 'react';
import { Phone, MessageCircle } from 'lucide-react';

declare global {
  interface Window {
    tidioChatApi: any;
  }
}

export default function ContactButtons() {
  const handleChatClick = () => {
    // Try tidioChatApi first (old API)
    if (window.tidioChatApi) {
      window.tidioChatApi.open();
      return;
    }

    // Try new Tidio API
    if ((window as any).Tidio) {
      (window as any).Tidio.open();
      return;
    }

    // Try clicking the Tidio bubble directly
    const tidioBubble = document.getElementById('tidio-chat-iframe') ||
                        document.querySelector('#tidio-chat') ||
                        document.querySelector('[id*="tidio"]');
    if (tidioBubble) {
      (tidioBubble as HTMLElement).click();
      return;
    }

    // Wait up to 8 seconds for Tidio to load
    let attempts = 0;
    const tryOpen = () => {
      attempts++;
      if (window.tidioChatApi) {
        window.tidioChatApi.open();
      } else if ((window as any).Tidio) {
        (window as any).Tidio.open();
      } else if (attempts < 8) {
        setTimeout(tryOpen, 1000);
      } else {
        window.open('https://wa.me/918248102813', '_blank');
      }
    };
    setTimeout(tryOpen, 1000);
  };

  return (
    <div
      style={{
        position: 'fixed',
        bottom: '80px',
        right: '16px',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        zIndex: 99999,
      }}
    >
      <div>
        <a
          href='tel:+918248102813'
          style={{
            width: '56px',
            height: '56px',
            borderRadius: '50%',
            backgroundColor: '#000000',
            border: '2px solid #FFD700',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            textDecoration: 'none',
            boxShadow: '0 4px 15px rgba(0,0,0,0.3)',
          }}
        >
          <Phone size={22} color='#FFD700' />
        </a>
      </div>
      <div>
        <button
          onClick={handleChatClick}
          style={{
            width: '56px',
            height: '56px',
            borderRadius: '50%',
            backgroundColor: '#000000',
            border: '2px solid #FFD700',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            boxShadow: '0 4px 15px rgba(0,0,0,0.3)',
          }}
        >
          <MessageCircle size={22} color='#FFD700' />
        </button>
      </div>
    </div>
  );
}
