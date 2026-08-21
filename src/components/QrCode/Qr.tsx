"use client";
import { QRCodeCanvas } from "qrcode.react";
import React from "react";

interface QrCodeViewProps
  extends React.DetailedHTMLProps<
    React.CanvasHTMLAttributes<HTMLCanvasElement>,
    HTMLCanvasElement
  > {
  value: string;
  size?: number; // Add size for pixel density
}

const QrCodeView = ({ value, size = 1024, ...rest }: QrCodeViewProps) => {
  return (
    
    <QRCodeCanvas
      value={value}
      size={size} // High pixel density
      {...rest}
      
    />
  );
};

export default QrCodeView;
// "use client"
// import { QRCodeCanvas } from "qrcode.react"
// import type React from "react"
// import { useState, useEffect } from "react"

// interface QrCodeViewProps
//   extends React.DetailedHTMLProps<React.CanvasHTMLAttributes<HTMLCanvasElement>, HTMLCanvasElement> {
//   value: string
//   size?: number
//   title?: string
// }

// const QrCodeView = ({ value, size = 1024, title, ...rest }: QrCodeViewProps) => {
//   const [mounted, setMounted] = useState(false)

//   useEffect(() => {
//     setMounted(true)
//   }, [])

//   // Only render QR code on client side to prevent hydration errors
//   if (!mounted) {
//     return <div className="aspect-square h-[250px] w-[250px] animate-pulse rounded-lg bg-muted"></div>
//   }

//   return (
//     <div className="relative">
//       <div className="aspect-square w-full max-w-[250px] sm:max-w-[300px]">
//         <QRCodeCanvas
//           value={value}
//           size={size}
//           level="H" // Higher error correction for better scanning
//           includeMargin={true}
//           style={{
//             width: "100%",
//             height: "100%",
//             maxWidth: "100%",
//             aspectRatio: "1/1",
//           }}
//           {...rest}
//         />
//       </div>
//       {title && (
//         <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 transform rounded-full bg-white px-3 py-1 text-xs font-medium shadow-sm">
//           {title}
//         </div>
//       )}
//     </div>
//   )
// }

// export default QrCodeView

