const CommentIcon = ({
  color = 'currentColor',
  opacity = 0.6,
  strokeWidth = 0,
  ...props
}: React.SVGProps<SVGSVGElement> & {
  color?: string;
  opacity?: number;
  strokeWidth?: number;
}) => (
  <svg
    width={16}
    height={16}
    viewBox="0 0 16 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    color={color}
    {...props}
  >
    <path
      d="M8.38476 11.074H12.3208C13.0376 11.074 13.6008 10.5036 13.6008 9.82119V4.45319C13.6008 3.77079 13.0376 3.20039 12.3208 3.20039H3.68076C2.96396 3.20039 2.40076 3.77079 2.40076 4.45319V9.82119C2.40076 10.5036 2.96396 11.074 3.68076 11.074H4.96076V13.6004H4.96316L4.96476 13.5996L8.38476 11.074ZM5.44076 14.2428C5.27039 14.3681 5.05766 14.4217 4.84825 14.3919C4.63885 14.3621 4.44946 14.2514 4.32076 14.0836C4.2178 13.9477 4.16191 13.782 4.16156 13.6116V11.874H3.68156C2.53276 11.874 1.60156 10.9548 1.60156 9.82119V4.45319C1.60076 3.31959 2.53196 2.40039 3.68076 2.40039H12.3208C13.4696 2.40039 14.4008 3.31959 14.4008 4.45319V9.82119C14.4008 10.9556 13.4696 11.874 12.3208 11.874H8.64876L5.44076 14.2428Z"
      fill="currentColor"
      fillOpacity={opacity}
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinejoin="round"
    />
  </svg>
);

export default CommentIcon;
