'use client';

import { useLocale } from '@/app/providers';
import { useReducedMotion } from '@/components/hooks/useReducedMotion';
import { Avatar, Modal } from '@heroui/react';
import Link from 'next/link';
import { type KeyboardEvent, useState } from 'react';
import { FaSpotify } from 'react-icons/fa6';
import Tilt from 'react-parallax-tilt';

export function ProfileAvatar() {
  const { copy } = useLocale();
  const reducedMotion = useReducedMotion();
  const [isOpen, setIsOpen] = useState(false);

  function openFromKeyboard(event: KeyboardEvent<HTMLAnchorElement>) {
    if (event.key !== ' ') {
      return;
    }

    event.preventDefault();
    setIsOpen(true);
  }

  const avatar = (
    <Avatar className="size-28 sm:size-40">
      <Avatar.Image alt="streetraceing" src="/images/streetraceing.jpeg" />
      <Avatar.Fallback>ST</Avatar.Fallback>
    </Avatar>
  );

  return (
    <>
      <Link
        href="/#bio"
        role="button"
        aria-label={copy.avatar.title}
        className="size-28 shrink-0 rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent sm:size-40"
        onClick={(event) => {
          event.preventDefault();
          setIsOpen(true);
        }}
        onKeyDown={openFromKeyboard}
      >
        {reducedMotion ? (
          avatar
        ) : (
          <Tilt
            tiltMaxAngleX={5}
            tiltMaxAngleY={5}
            tiltReverse
            scale={1.02}
            perspective={750}
          >
            {avatar}
          </Tilt>
        )}
      </Link>

      <Modal>
        <Modal.Backdrop isOpen={isOpen} onOpenChange={setIsOpen}>
          <Modal.Container>
            <Modal.Dialog>
              <Modal.CloseTrigger />
              <Modal.Header>
                <Modal.Icon className="bg-default text-foreground">
                  <FaSpotify className="size-5" />
                </Modal.Icon>
                <Modal.Heading>{copy.avatar.title}</Modal.Heading>
              </Modal.Header>
              <Modal.Body className="flex flex-col gap-4">
                <p>{copy.avatar.description}</p>
                <div className="block transform-gpu overflow-hidden rounded-2xl border-0">
                  <iframe
                    title={copy.avatar.spotifyTitle}
                    data-testid="embed-iframe"
                    src="https://open.spotify.com/embed/track/4VlFiY2g9ABVueOKPjyezU?utm_source=generator&si=174f48898a574e0e"
                    width="100%"
                    height="352"
                    className="block border-0"
                    style={{ transform: 'translateZ(0)' }}
                    allowFullScreen
                    allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                    loading="lazy"
                  />
                </div>
              </Modal.Body>
            </Modal.Dialog>
          </Modal.Container>
        </Modal.Backdrop>
      </Modal>
    </>
  );
}
