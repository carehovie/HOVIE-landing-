import { useEffect, useRef } from 'react';

const AD_SCRIPT_SRC = 'https://bicea.org/21/7c49f3d1db864ccc9ebda5bd611fd903';
const AD_CONTAINER_ID = 'container-7c49f3d1db864ccc9ebda5bd611fd903';
const SOCIAL_BAR_SCRIPT_SRC = 'https://bicea.org/14/7ca113ffe744910e9069ea070d29d048';
const AFDERS_AD_SCRIPT_SRC = 'https://afders.org/1/bfd0cf0f5cc65e286dd68d18506a874e';

export function AdBanner() {
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;

    const existing = wrapper.querySelector<HTMLScriptElement>(`script[src="${AD_SCRIPT_SRC}"]`);
    if (existing) return;

    const script = document.createElement('script');
    script.async = true;
    script.setAttribute('fetchpriority', 'high');
    script.setAttribute('data-cfasync', 'false');
    script.src = AD_SCRIPT_SRC;

    wrapper.appendChild(script);

    return () => {
      script.remove();
      const container = document.getElementById(AD_CONTAINER_ID);
      if (container) {
        container.innerHTML = '';
      }
    };
  }, []);

  return (
    <section className="relative z-10 w-full px-4 py-6 sm:px-6 lg:px-8" aria-label="Sponsored Banner">
      <div ref={wrapperRef} className="mx-auto flex max-w-5xl items-center justify-center">
        <div id={AD_CONTAINER_ID} className="w-full flex justify-center" />
      </div>
    </section>
  );
}

export function SocialBarAd() {
  useEffect(() => {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${SOCIAL_BAR_SCRIPT_SRC}"]`);
    if (existing) return;

    const script = document.createElement('script');
    script.async = true;
    script.setAttribute('data-cfasync', 'false');
    script.src = SOCIAL_BAR_SCRIPT_SRC;

    document.body.appendChild(script);

    return () => {
      script.remove();
    };
  }, []);

  return null;
}

export function ExtraAdScript() {
  useEffect(() => {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${AFDERS_AD_SCRIPT_SRC}"]`);
    if (existing) return;

    const script = document.createElement('script');
    script.async = true;
    script.setAttribute('data-cfasync', 'false');
    script.src = AFDERS_AD_SCRIPT_SRC;

    document.body.appendChild(script);

    return () => {
      script.remove();
    };
  }, []);

  return null;
}
