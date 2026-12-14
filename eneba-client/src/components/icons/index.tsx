import type { SVGProps } from "react";
export function CartIcon({ className = "w-6 h-auto" }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 12.75H5.386a1 1 0 0 1-.986-.833L2.642 1.584A1 1 0 0 0 1.656.752H1" />
      <path d="M4.031 9.75h8.048a2 2 0 0 0 1.94-1.515l.966-3.866a.5.5 0 0 0-.485-.622H3.011" />
      <circle cx="5.75" cy="14.5" r=".25" />
      <circle cx="10.75" cy="14.5" r=".25" />
    </svg>
  );
}

export function HeartIcon({
  className = "size-6",
  ...props
}: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      {...props}
    >
      <path d="M12 21.844l-9.588-10A5.672 5.672 0 0 1 1.349 5.293a5.673 5.673 0 0 1 9.085-1.474L12 5.384l1.566-1.565a5.673 5.673 0 0 1 9.085 1.474a5.673 5.673 0 0 1-1.062 6.548Z" />
    </svg>
  );
}

export function WishlistBadge({
  className = "w-10",
  saved = false,
}: {
  className?: string;
  saved?: boolean;
}) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 48 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* ribbon and border */}
      <path
        d="M.5.5h47v62.5L24 45.5.5 63V.5Z"
        className={
          saved
            ? "fill-[#2bbd97] stroke-[#2bbd97]"
            : "fill-black/60 stroke-white/20"
        }
      />
      {/* heart fill */}
      <path
        className={saved ? "fill-white" : "fill-transparent"}
        d="M35.3 18.08a6.57 6.57 0 0 0-10.44-1.71l-.86.78-.83-.76a6.53 6.53 0 0 0-5.69-1.8 6.45 6.45 0 0 0-3.57 10.95l9.37 9.66a1 1 0 0 0 1.44 0l9.36-9.64a6.4 6.4 0 0 0 1.22-7.48Z"
      />
      {/* heart outline */}
      <path
        className="fill-white"
        fillRule="evenodd"
        clipRule="evenodd"
        d="M27.3 15.3a5.7 5.7 0 0 1 5.29.87 6.09 6.09 0 0 1 1.79 2.18 6.24 6.24 0 0 1-1.1 7l-8.79 9.43a.67.67 0 0 1-.98 0l-8.79-9.42a6.24 6.24 0 0 1-1.1-7v-.01a6.09 6.09 0 0 1 1.8-2.17 5.8 5.8 0 0 1 5.28-.89c.88.3 1.68.8 2.34 1.48l.96.9.96-.9a5.88 5.88 0 0 1 2.34-1.48Zm5.85 3.7a4.67 4.67 0 0 0-1.37-1.67 4.45 4.45 0 0 0-4.06-.68 4.51 4.51 0 0 0-1.82 1.16l-1.44 1.36a.67.67 0 0 1-.92 0l-1.44-1.36-.02-.02a4.51 4.51 0 0 0-3.91-1.3c-.7.12-1.37.4-1.95.84a4.67 4.67 0 0 0-1.79 4.48 4.66 4.66 0 0 0 1.27 2.55l8.3 8.9 8.3-8.9v-.02a4.76 4.76 0 0 0 .84-5.35Z"
      />
    </svg>
  );
}
