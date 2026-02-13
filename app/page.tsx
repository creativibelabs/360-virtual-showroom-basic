"use client";

import Image from "next/image";
import { useState, useRef } from "react";
import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();
  const [uploadedImages, setUploadedImages] = useState<{
    [key: string]: string;
  }>({});

  const fileInputRefs = useRef<{ [key: string]: HTMLInputElement | null }>({});

  const handleFileUpload = (roomName: string, file: File) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      setUploadedImages((prev) => ({
        ...prev,
        [roomName]: reader.result as string,
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = (roomName: string) => {
    setUploadedImages((prev) => {
      const updated = { ...prev };
      delete updated[roomName];
      return updated;
    });
    if (fileInputRefs.current[roomName]) {
      fileInputRefs.current[roomName]!.value = "";
    }
  };

  const handleButtonClick = (roomName: string) => {
    fileInputRefs.current[roomName]?.click();
  };

  return (
    <div className="relative min-h-screen bg-black text-white">
      {/* Background Image */}
      <div className="absolute inset-0">
        <Image
          src="/assets/section-background.png"
          alt="Background"
          fill
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-black/40"></div>
      </div>

      {/* Content */}
      <div className="relative z-10">
        {/* Hero Section */}
        <main className="mx-auto max-w-450 px-8 py-16">
          <div className="flex items-center justify-between gap-180">
            {/* Left Content */}
            <div className="flex-1">
              <h1 className="mb-8 text-6xl font-bold leading-tight">
                Select a <span className="text-red-500">room</span> for
                <br />
                <span className="text-red-500">upgradation</span>
              </h1>

              <div className="mb-4 flex items-center gap-2 text-sm">
                <svg
                  width="18"
                  height="16"
                  viewBox="0 0 18 16"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    fill-rule="evenodd"
                    clip-rule="evenodd"
                    d="M15.483 2.21186H13.8241L13.2712 1.10593C12.9455 0.462831 12.7757 0 12.1652 0H5.52965C4.91917 0 4.71679 0.527528 4.42372 1.10593L3.87075 2.21186H2.21186C0.99036 2.21186 0 3.20222 0 4.42372V13.2712C0 14.4927 0.99036 15.483 2.21186 15.483H15.483C16.7045 15.483 17.6949 14.4927 17.6949 13.2712V4.42372C17.6949 3.20222 16.7045 2.21186 15.483 2.21186ZM8.84743 13.2712C6.40444 13.2712 4.42372 11.2904 4.42372 8.84743C4.42372 6.40444 6.40444 4.42372 8.84743 4.42372C11.2904 4.42372 13.2712 6.40444 13.2712 8.84743C13.2712 11.2904 11.2904 13.2712 8.84743 13.2712ZM8.84743 5.52965C7.01546 5.52965 5.52965 7.01546 5.52965 8.84743C5.52965 10.6794 7.01546 12.1652 8.84743 12.1652C10.6794 12.1652 12.1652 10.6794 12.1652 8.84743C12.1652 7.01546 10.6794 5.52965 8.84743 5.52965Z"
                    fill="#ED3D37"
                  />
                </svg>

                <span>Upload a picture of your room</span>
              </div>

              <div className="mb-8 flex items-center gap-2 text-sm">
                <svg
                  width="19"
                  height="22"
                  viewBox="0 0 19 22"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M8.87975 9.49878L1.07438 6.69066M8.87975 9.49878L16.6875 6.69994M8.87975 9.49878V18.8217M2.86923 16.8062L7.94731 18.5985C8.29288 18.7204 8.46562 18.7814 8.64283 18.8056C8.80007 18.8271 8.95942 18.8271 9.11666 18.8056C9.29387 18.7814 9.46661 18.7204 9.81218 18.5985L14.8902 16.8062C15.5633 16.5687 15.8997 16.4499 16.1482 16.2369C16.3675 16.0489 16.537 15.8094 16.6414 15.5399C16.7595 15.2348 16.7595 14.8779 16.7595 14.1642V7.93139C16.7595 7.2177 16.7595 6.86086 16.6414 6.55573C16.537 6.28625 16.3675 6.04678 16.1482 5.85868C15.8997 5.64572 15.5633 5.52696 14.8902 5.28942L9.81218 3.49717C9.46661 3.37521 9.29387 3.31423 9.11666 3.29003C8.95942 3.26856 8.80007 3.26856 8.64283 3.29003C8.46562 3.31423 8.29288 3.37521 7.94731 3.49717L2.86923 5.28942C2.19622 5.52696 1.85972 5.64572 1.61133 5.85868C1.39194 6.04678 1.22251 6.28625 1.11815 6.55573C1 6.86086 1 7.2177 1 7.93139V14.1642C1 14.8779 1 15.2348 1.11815 15.5399C1.22251 15.8094 1.39194 16.0489 1.61133 16.2369C1.85972 16.4499 2.19622 16.5687 2.86923 16.8062Z"
                    stroke="#ED3D37"
                    stroke-width="1.75105"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>

                <span>Try our products in your room</span>
              </div>

              {/* Room Grid */}
              <div className="mb-8 grid grid-cols-3 gap-4">
                {[
                  { name: "Left Wall" },
                  { name: "Right Wall" },
                  { name: "Front Wall" },
                  { name: "Back Wall" },
                  { name: "Ceiling" },
                ].map((room) => (
                  <div key={room.name} className="relative">
                    <input
                      type="file"
                      ref={(el) => {
                        fileInputRefs.current[room.name] = el;
                      }}
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          handleFileUpload(room.name, file);
                        }
                      }}
                    />
                    {uploadedImages[room.name] ? (
                      <div className="relative overflow-hidden rounded-lg border-2 border-solid border-red-500 bg-black/40">
                        <img
                          src={uploadedImages[room.name]}
                          alt={room.name}
                          className="h-32 w-full object-cover"
                        />
                        <div className="absolute bottom-0 left-0 right-0 bg-linear-to-t from-black/80 to-transparent p-2">
                          <span className="text-xs text-white">{room.name}</span>
                        </div>
                        <button
                          onClick={() => handleRemoveImage(room.name)}
                          className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-red-500 text-white transition-colors hover:bg-red-600"
                        >
                          <svg
                            width="12"
                            height="12"
                            viewBox="0 0 12 12"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                          >
                            <path
                              d="M9 3L3 9M3 3L9 9"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => handleButtonClick(room.name)}
                        className="flex h-32 w-full flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-red-500/50 bg-black/40 text-sm text-red-500 transition-all hover:border-red-500 hover:bg-red-500/10"
                      >
                        <Image
                          src="/assets/upload-icon.png"
                          alt="Upload"
                          width={24}
                          height={24}
                        />
                        <span>{room.name}</span>
                      </button>
                    )}
                  </div>
                ))}
              </div>

              <button 
                onClick={() => {
                  // Store uploaded images in localStorage
                  localStorage.setItem("roomImages", JSON.stringify(uploadedImages));
                  router.push("/visualize");
                }}
                className="flex items-center gap-2 rounded-full bg-red-500 px-8 py-4 font-semibold text-white transition-colors hover:bg-red-600"
              >
                <Image
                  src="/assets/button-icon.png"
                  alt="Visualize"
                  width={24}
                  height={24}
                />
                Visualize Now
              </button>
            </div>

            {/* Right side is part of the background image */}
            <div className="flex-1"></div>
          </div>
        </main>
      </div>
    </div>
  );
}
