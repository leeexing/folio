<template>
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="280"
    height="220"
    viewBox="0 0 280 220"
    role="img"
    aria-label="摄像机告警示意图"
  >
    <defs>
      <linearGradient id="alert-image-background" x1="0" y1="0" x2="1" y2="1">
        <stop stop-color="#311118" />
        <stop offset="1" stop-color="#0f1c31" />
      </linearGradient>
    </defs>
    <rect width="280" height="220" rx="14" fill="url(#alert-image-background)" />
    <circle cx="140" cy="104" r="56" fill="#ff4d4f" fill-opacity=".16" />
    <path d="M140 55 191 151H89L140 55Z" fill="#ff4d4f" />
    <rect x="134" y="84" width="12" height="37" rx="6" fill="#fff" />
    <circle cx="140" cy="135" r="7" fill="#fff" />
    <text x="140" y="190" fill="#ffd8d8" font-family="Arial, sans-serif" font-size="16" text-anchor="middle">CAMERA ALERT</text>
  </svg>
</template>
