export default function Card({ title, children, className = '', padding = 'p-6' }) {
  return (
    <div className={`bg-white rounded-xl shadow-sm border border-gray-200 ${padding} ${className}`}>
      {title && <h3 className="text-lg font-semibold text-gray-900 mb-4">{title}</h3>}
      {children}
    </div>
  );
}
