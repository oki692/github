import { useEffect, useRef } from 'react';

export function useIOSKeyboard() {
  const lastOffsetTop = useRef(0);

  useEffect(() => {
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || 
                  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

    const setAppHeight = () => {
      const vh = window.visualViewport?.height ?? window.innerHeight;
      document.documentElement.style.setProperty('--app-height', `${vh}px`);
    };

    const handleViewportResize = () => {
      const vv = window.visualViewport;
      if (!vv) return;

      setAppHeight();

      const viewportHeight = window.innerHeight;
      const currentHeight = vv.height;
      const keyboardHeight = viewportHeight - currentHeight;

      if (keyboardHeight > 150) {
        document.body.classList.add('keyboard-open');
        document.documentElement.style.setProperty('--keyboard-height', `${keyboardHeight}px`);
        
        if (isIOS) {
          window.scrollTo(0, 0);
        }
      } else {
        document.body.classList.remove('keyboard-open');
        document.documentElement.style.setProperty('--keyboard-height', '0px');

        if (isIOS && vv.offsetTop !== 0 && vv.offsetTop !== lastOffsetTop.current) {
          window.scrollBy(0, -1);
          window.scrollBy(0, 1);
        }
      }

      lastOffsetTop.current = vv.offsetTop;
    };

    const handleFocus = (e: FocusEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') {
        document.body.classList.add('input-focused');
        
        setTimeout(() => {
          window.scrollTo(0, 0);
          setAppHeight();
          
          // Scroll input into view
          const inputContainer = target.closest('.chat-input-container');
          if (inputContainer) {
            inputContainer.scrollIntoView({ block: 'end', behavior: 'smooth' });
          } else {
            target.scrollIntoView({ block: 'center', behavior: 'smooth' });
          }
        }, 300);
      }
    };

    const handleBlur = (e: FocusEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') {
        setTimeout(() => {
          if (!document.activeElement || 
              (document.activeElement.tagName !== 'INPUT' && 
               document.activeElement.tagName !== 'TEXTAREA')) {
            document.body.classList.remove('input-focused');
            document.body.classList.remove('keyboard-open');
            
            if (isIOS) {
              window.scrollTo(0, 0);
              window.scrollBy(0, -1);
              window.scrollBy(0, 1);
            }
            
            setAppHeight();
          }
        }, 100);
      }
    };

    setAppHeight();

    const vv = window.visualViewport;
    if (vv) {
      vv.addEventListener('resize', handleViewportResize);
      vv.addEventListener('scroll', handleViewportResize);
    }

    document.addEventListener('focusin', handleFocus, true);
    document.addEventListener('focusout', handleBlur, true);
    window.addEventListener('resize', setAppHeight);
    window.addEventListener('orientationchange', () => {
      setTimeout(setAppHeight, 100);
    });

    return () => {
      if (vv) {
        vv.removeEventListener('resize', handleViewportResize);
        vv.removeEventListener('scroll', handleViewportResize);
      }
      document.removeEventListener('focusin', handleFocus, true);
      document.removeEventListener('focusout', handleBlur, true);
      window.removeEventListener('resize', setAppHeight);
    };
  }, []);
}
