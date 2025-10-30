
'use client';

interface GoogleMapProps {
  src: string;
}

const GoogleMap: React.FC<GoogleMapProps> = ({ src }) => {
  if (!src) {
    return <div className="w-full h-full bg-gray-200 flex items-center justify-center">Mapa no disponible</div>;
  }

  return (
    <iframe
      src={src}
      width="100%"
      height="100%"
      style={{ border: 0 }}
      allowFullScreen={false}
      loading="lazy"
      referrerPolicy="no-referrer-when-downgrade"
    ></iframe>
  );
};

export default GoogleMap;
