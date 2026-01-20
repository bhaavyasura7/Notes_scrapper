
export default function StatsCard({ title, count, icon: Icon, color }) {
    return (
        <div style={{
            backgroundColor: color,
            borderRadius: '24px',
            padding: '24px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            height: '140px',
            position: 'relative',
            minWidth: '200px'
        }}>
            <div>
                <h3 style={{ fontSize: '16px', fontWeight: 500, marginBottom: '8px' }}>{title}</h3>
                <p style={{ fontSize: '32px', fontWeight: 700 }}>{count}</p>
            </div>

            <div style={{
                position: 'absolute',
                right: '24px',
                bottom: '24px',
                backgroundColor: 'rgba(255,255,255,0.5)',
                width: '48px',
                height: '48px',
                borderRadius: '16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
            }}>
                {Icon && <Icon size={24} color="#111827" />}
            </div>
        </div>
    );
}
