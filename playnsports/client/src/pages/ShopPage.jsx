import Navbar from '../components/Navbar';

export default function ShopPage() {
  return (
    <div className="dark relative w-screen h-screen bg-black overflow-hidden">
      <div className="absolute top-0 left-0 right-0 z-50">
        <Navbar />
      </div>
      <video
        src="/launching-soon.mp4?v=2"
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
        aria-label="Shop Launching Soon"
        className="w-full h-full object-cover pointer-events-none select-none"
      />
    </div>
  );
}
