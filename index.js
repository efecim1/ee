import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import WeddingDressFinanceSystem from './WeddingDressFinanceSystem';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <WeddingDressFinanceSystem />
  </React.StrictMode>
);

// PWA Service Worker Registration
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then((registration) => {
        console.log('SW registered: ', registration);
        
        // Yeni versiyon kontrol
        registration.addEventListener('updatefound', () => {
          const newWorker = registration.installing;
          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed') {
              if (navigator.serviceWorker.controller) {
                // Yeni versiyon mevcut
                if (confirm('Yeni versiyon mevcut. Uygulamayı yenileyelim mi?')) {
                  window.location.reload();
                }
              }
            }
          });
        });
      })
      .catch((registrationError) => {
        console.log('SW registration failed: ', registrationError);
      });
  });
}

// PWA Install Prompt
let deferredPrompt;
window.addEventListener('beforeinstallprompt', (e) => {
  console.log('PWA install prompt gösterilecek');
  e.preventDefault();
  deferredPrompt = e;
  
  // Install butonu göster
  const installButton = document.createElement('button');
  installButton.innerText = 'Uygulamayı Yükle';
  installButton.style.cssText = `
    position: fixed;
    bottom: 20px;
    right: 20px;
    background: #eab308;
    color: black;
    border: none;
    padding: 12px 20px;
    border-radius: 25px;
    font-weight: bold;
    cursor: pointer;
    box-shadow: 0 4px 12px rgba(0,0,0,0.3);
    z-index: 1000;
  `;
  
  installButton.addEventListener('click', () => {
    installButton.style.display = 'none';
    deferredPrompt.prompt();
    deferredPrompt.userChoice.then((choiceResult) => {
      if (choiceResult.outcome === 'accepted') {
        console.log('PWA yüklendi');
      }
      deferredPrompt = null;
    });
  });
  
  document.body.appendChild(installButton);
});

// PWA yüklendiğinde install butonunu gizle
window.addEventListener('appinstalled', () => {
  console.log('PWA yüklendi!');
  const installButton = document.querySelector('button');
  if (installButton) {
    installButton.style.display = 'none';
  }
});