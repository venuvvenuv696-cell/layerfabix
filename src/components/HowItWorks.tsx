import { ShoppingBag, Send, CreditCard } from 'lucide-react';

export default function HowItWorks() {
  const steps = [
    {
      icon: ShoppingBag,
      title: "Choose Product",
      desc: "Browse our collection of 3D, VMC parts or machines and select what fits your project."
    },
    {
      icon: Send,
      title: "Place Order",
      desc: "Fill out the order form with your details. No payment required upfront."
    },
    {
      icon: CreditCard,
      title: "Pay on Delivery",
      desc: "Receive your precision-engineered parts and pay once you have inspected the quality."
    }
  ];

  return (
    <section className="py-24 bg-gray-50/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold tracking-tight text-gray-900 mb-4">How it Works</h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Our streamlined Cash on Delivery (COD) process ensures you get top-quality components with zero risk.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 relative">
          {/* Connector Line (Desktop) */}
          <div className="hidden md:block absolute top-[2.25rem] left-[20%] right-[20%] h-px border-t border-dashed border-gray-300 -z-10" />
          
          {steps.map((step, i) => (
            <div key={i} className="text-center group">
              <div className="relative inline-flex items-center justify-center w-16 h-16 rounded-full bg-white border-2 border-gray-100 shadow-sm mb-6 transition-transform group-hover:scale-110">
                <step.icon className="w-8 h-8 text-black" />
                <div className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-black text-white text-xs font-bold flex items-center justify-center">
                  {i + 1}
                </div>
              </div>
              <h3 className="text-xl font-bold mb-3">{step.title}</h3>
              <p className="text-gray-600 leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
