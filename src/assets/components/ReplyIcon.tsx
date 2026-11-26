import * as React from 'react';
const ReplyIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    width={15}
    height={12}
    viewBox="0 0 15 12"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <path
      d="M13.3333 11.8327V8.49935C13.3333 7.8049 13.0903 7.21463 12.6042 6.72852C12.1181 6.2424 11.5278 5.99935 10.8333 5.99935H3.1875L6.1875 8.99935L5 10.166L0 5.16602L5 0.166016L6.1875 1.33268L3.1875 4.33268H10.8333C11.9861 4.33268 12.9689 4.73907 13.7817 5.55185C14.5944 6.36463 15.0006 7.34713 15 8.49935V11.8327H13.3333Z"
      fill="#0F1324"
      fillOpacity={0.6}
      style={{
        fill: 'color(display-p3 0.0588 0.0745 0.1412)',
        fillOpacity: 0.6,
      }}
    />
  </svg>
);
export default ReplyIcon;
