// "use client";

// import React, { useState } from "react";
// import { Input } from "@/components/ui/input";
// import { Search, X } from "lucide-react";
// import { motion, AnimatePresence } from "framer-motion";

// interface AnimatedSearchInputProps {
//   value: string;
//   onChange: (value: string) => void;
//   placeholder?: string;
// }

// const SearchBar = ({
//   value,
//   onChange,
//   placeholder = "Search outlets...",
// }: AnimatedSearchInputProps) => {
//   const [isFocused, setIsFocused] = useState(false);
//   const [isHovered, setIsHovered] = useState(false);

//   return (
//     <motion.div
//       className="relative w-full max-w-[320px] md:max-w-[350px]"
//       initial={{ opacity: 0, y: -10 }}
//       animate={{ opacity: 1, y: 0 }}
//       transition={{ duration: 0.3 }}
//       onMouseEnter={() => setIsHovered(true)}
//       onMouseLeave={() => setIsHovered(false)}
//     >
//       {/* Background Glow Effect */}
//       <motion.div
//         className="absolute inset-0 rounded-full bg-gradient-to-r from-primary/60 via-primary/40 to-primary/60 blur-lg opacity-30"
//         animate={{ opacity: isHovered || isFocused ? 0.5 : 0.2 }}
//         transition={{ duration: 0.3 }}
//       />

//       <motion.div
//         className="relative flex items-center bg-white/80 shadow-md border-2 border-black rounded-full"
//         animate={{
//           scale: isFocused ? 1.03 : 1,
//           boxShadow: isFocused ? "0px 0px 15px rgba(0,0,0,0.2)" : "none",
//         }}
//         transition={{ duration: 0.3 }}
//       >
//         {/* Search Icon */}
//         <motion.div
//           className="absolute left-4 text-muted-foreground"
//           animate={{
//             scale: isFocused ? 1.1 : 1,
//             rotate: isFocused ? 0 : -5,
//           }}
//           transition={{ duration: 0.2 }}
//         >
//           <Search size={18} className="text-gray-700" />
//         </motion.div>

//         {/* Search Input Field */}
//         <Input
//           type="text"
//           placeholder={placeholder}
//           className="pl-10 pr-10 py-4 w-full bg-transparent text-black font-medium placeholder-gray-500 focus:outline-none"
//           value={value}
//           onChange={(e) => onChange(e.target.value)}
//           onFocus={() => setIsFocused(true)}
//           onBlur={() => setIsFocused(false)}
//         />

//         {/* Clear Button */}
//         <AnimatePresence>
//           {value && (
//             <motion.button
//               className="absolute right-3 text-gray-500 hover:text-black"
//               onClick={() => onChange("")}
//               initial={{ opacity: 0, scale: 0.8 }}
//               animate={{ opacity: 1, scale: 1 }}
//               exit={{ opacity: 0, scale: 0.8 }}
//               transition={{ duration: 0.2 }}
//               aria-label="Clear search"
//             >
//               <X size={18} />
//             </motion.button>
//           )}
//         </AnimatePresence>
//       </motion.div>
//     </motion.div>
//   );
// };

// export default SearchBar;
"use client";

import React, { useState } from "react";
import { Input } from "@/components/ui/input";
import { Search, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface AnimatedSearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

const SearchBar = ({
  value,
  onChange,
  placeholder = "Search...",
}: AnimatedSearchInputProps) => {
  const [isFocused, setIsFocused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  return (
    <motion.div
      className="relative w-full max-w-[320px] md:max-w-[350px]"
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Background Glow Effect */}
      <motion.div
        className="absolute inset-0 rounded-full bg-gradient-to-r from-primary/60 via-primary/40 to-primary/60 blur-lg opacity-30"
        animate={{ opacity: isHovered || isFocused ? 0.5 : 0.2 }}
        transition={{ duration: 0.3 }}
      />

      <motion.div
        className="relative flex items-center bg-white/80 shadow-md border-none rounded-full"
        animate={{
          scale: isFocused ? 1.03 : 1,
          boxShadow: isFocused ? "0px 0px 15px rgba(0,0,0,0.2)" : "none",
        }}
        transition={{ duration: 0.3 }}
      >
        {/* Search Icon */}
        <motion.div
          className="absolute left-4 text-muted-foreground"
          animate={{
            scale: isFocused ? 1.1 : 1,
            rotate: isFocused ? 0 : -5,
          }}
          transition={{ duration: 0.2 }}
        >
          <Search size={18} className="text-gray-700" />
        </motion.div>

        {/* Search Input Field */}
        <Input
          type="text"
          placeholder={placeholder}
          className="pl-10 pr-10 py-4 w-full bg-transparent text-black font-medium placeholder-gray-500 focus:outline-none focus:ring-0 focus:border-transparent border-none"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
        />

        {/* Clear Button */}
        <AnimatePresence>
          {value && (
            <motion.button
              className="absolute right-3 text-gray-500 hover:text-black focus:outline-none focus:ring-0 focus:border-transparent"
              onClick={() => onChange("")}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.2 }}
              aria-label="Clear search"
            >
              <X size={18} />
            </motion.button>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
};

export default SearchBar;
