import React from 'react';
import { BallTriangle } from 'react-loader-spinner';
import { BeatLoader } from 'react-spinners';

// export default function LoadingCard() {
//   return (
//     <div className="fixed inset-0 z-[9999999999] flex items-center justify-center bg-black/10 backdrop-blur-[1px]">
//       <div className="bg-white px-6 py-4 rounded-xl shadow-lg">
//         <BeatLoader
//           color="rgba(90, 96, 168, 1)"
//           size={12}
//           speedMultiplier={0.9}
//         />
//       </div>
//     </div>
//   );
// }

export default function LoadingCard() {
  return (
    <div className="fixed  inset-0 bg-white flex justify-center items-center z-[9999999999]">
      <BeatLoader
        color="rgba(90, 96, 168, 1)"
        loading={true}
        size={15}
        speedMultiplier={1}
      />
    </div>
  );
}
