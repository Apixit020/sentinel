'use client';

import React, { useState } from 'react';
import Image, { StaticImageData } from 'next/image';
import { User, Cpu } from 'lucide-react';
import avatarElderlyImg from '@/src/assets/images/avatar_elderly_user_1796661796736.jpg';
import avatarDaughterImg from '@/src/assets/images/avatar_family_daughter_1796661796607.jpg';
import avatarSonImg from '@/src/assets/images/avatar_family_son_1796661797929.jpg';
import sentinelClipImg from '@/src/assets/images/sentinel_clip_device_1796661798157.jpg';

const AVATAR_MAP: Record<'elderly' | 'daughter' | 'son', StaticImageData> = {
  elderly: avatarElderlyImg,
  daughter: avatarDaughterImg,
  son: avatarSonImg,
};

export function AvatarImage({
  variant,
  alt,
  className = 'w-11 h-11 rounded-full object-cover',
}: {
  variant: 'elderly' | 'daughter' | 'son' | 'custom';
  alt: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (variant === 'custom' || failed) {
    return (
      <div
        className={`${className} bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center shrink-0`}
        aria-label={alt}
      >
        <User className="w-6 h-6" aria-hidden="true" />
      </div>
    );
  }

  return (
    <div className={`${className} relative overflow-hidden shrink-0 bg-light-surface-container`}>
      <Image
        src={AVATAR_MAP[variant]}
        alt={alt}
        fill
        sizes="80px"
        className="object-cover"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
      />
    </div>
  );
}

export function ClipDeviceImage({
  alt = 'อุปกรณ์เสริม SENTINEL CLIP',
  className = 'w-full h-44 rounded-lg',
}: {
  alt?: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`${className} bg-gradient-to-br from-light-primary to-light-secondary text-white flex flex-col items-center justify-center gap-2`}
        aria-label={alt}
      >
        <Cpu className="w-10 h-10" aria-hidden="true" />
        <span className="font-label text-sm font-semibold">SENTINEL CLIP BLE</span>
      </div>
    );
  }

  return (
    <div className={`${className} relative overflow-hidden bg-light-surface-container-low`}>
      <Image
        src={sentinelClipImg}
        alt={alt}
        fill
        sizes="(max-width: 768px) 360px, 480px"
        className="object-cover"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
      />
    </div>
  );
}
