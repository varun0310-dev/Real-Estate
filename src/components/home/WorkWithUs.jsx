import React from 'react';
import PropertyLogo from '@assets/homelogo/property-logo.svg';
import HomeLogo from '@assets/homelogo/home-logo.svg';
import TrustedLogo from '@assets/homelogo/trusted-logo.svg';

// Feature card data
const cardData = [
    {
        id: 1,
        image: PropertyLogo,
        title: 'Wide Range of Properties',
        description: 'Explore an extensive selection of verified residential, commercial, and rental properties tailored to your lifestyle and budget.',
    },
    {
        id: 2,
        image: HomeLogo,
        title: 'Buy or Rent Homes',
        description: 'Find your ideal home or sell and rent out your property at the best market value with verified buyer inquiries.',
    },
    {
        id: 3,
        image: TrustedLogo,
        title: 'Trusted by Thousands',
        description: 'Join thousands of satisfied buyers and sellers connecting seamlessly through our verified and secure real estate platform.',
    },
];

const WorkWithUs = () => {
    return (
        <div className='max-w-[1320px] mx-auto bg-white mt-20 px-4 sm:px-6 lg:px-8 mb-10'>
            {/* Heading */}
            <div className='flex flex-col justify-center items-center text-center mb-10 px-2'>
                <h2 className='font-extrabold text-3xl sm:text-4xl md:text-[40px] leading-tight text-[#111111]'>
                    Why You Should Work With Us
                </h2>
                <p className='font-normal text-sm sm:text-base text-[#111111]/60 mt-2 max-w-2xl'>
                    Discover how our trusted platform makes buying, selling, and renting properties seamless and secure.
                </p>
            </div>

            {/* Card Section */}
            <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8'>
                {cardData.map((card) => (
                    <div
                        key={card.id}
                        className='flex flex-col items-center text-center p-6 bg-[#F9FAFB] rounded-xl shadow-xs hover:shadow-md transition-shadow duration-300 border border-gray-100'
                    >
                        <img 
                            src={card.image} 
                            alt={card.title} 
                            className='mb-4 h-[60px] w-auto' 
                            onError={(e) => { e.target.style.display = 'none'; }}
                        />
                        <h3 className='font-bold text-lg md:text-xl text-[#111111]'>
                            {card.title}
                        </h3>
                        <p className='text-sm text-[#111111]/70 mt-2 leading-relaxed'>
                            {card.description}
                        </p>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default WorkWithUs;
