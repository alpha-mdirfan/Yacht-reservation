
'use client';

import Link from 'next/link';
import Image from 'next/image';

export const KnowInvestmentLogo = ({ className }: { className?: string }) => (
    <Link href="/" className={`flex items-center space-x-2 ${className}`}>
        <Image
            src="/kig_logo_round.png"
            alt="Know Investment Group Logo"
            width={40}
            height={40}
            className="h-10 w-10 rounded-full"
            priority
        />
    </Link>
);
