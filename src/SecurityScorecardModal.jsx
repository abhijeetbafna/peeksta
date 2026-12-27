import {
  Modal,
  ModalHeader,
  ModalBody,
  Badge
} from './components/ui';
import { SECURITY_GRADE_STYLES } from './theme/theme';
import {
  IconShield,
  IconCheckCircle,
  IconAlertTriangle,
  IconInfo
} from './icons';

export default function SecurityScorecardModal({
  isOpen,
  onClose,
  securityData
}) {
  if (!securityData) return null;

  const { score, grade, gradeColor, findings = [], recommendations = [] } = securityData;
  const gradeStyle = SECURITY_GRADE_STYLES[grade] || {
    color: gradeColor || 'var(--status-warning)',
    bg: 'var(--status-warning-soft)',
    border: 'var(--status-warning-border)'
  };

  const statusTone = score >= 85 ? 'success' : score >= 65 ? 'warning' : 'danger';
  const statusLabel =
    score >= 85
      ? 'Strong Protection'
      : score >= 65
      ? 'Moderate Risk Exposure'
      : 'Security Vulnerabilities Detected';

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="640px"
      ariaLabel="Security and Privacy Health Scorecard"
    >
      <ModalHeader
        title="Security & Privacy Health Scorecard"
        subtitle="Audit of account security, 2FA status, and data exposure"
        icon={<IconShield size={18} />}
        onClose={onClose}
        closeLabel="Close security scorecard"
      />

      <ModalBody>
        {/* Hero Score Card */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '16px',
            padding: '18px 20px',
            borderRadius: 'var(--radius-lg)',
            backgroundColor: 'var(--surface-canvas)',
            border: '1px solid var(--border-subtle)',
            marginBottom: '20px'
          }}
        >
          <div style={{ minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <span
                style={{
                  fontSize: '11px',
                  color: 'var(--ink-secondary)',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em'
                }}
              >
                Account Security Rating
              </span>
              <Badge tone={statusTone} size="sm">
                {statusLabel}
              </Badge>
            </div>
            <h2
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '18px',
                fontWeight: 800,
                margin: '6px 0 4px',
                color: 'var(--ink-primary)'
              }}
            >
              {statusLabel}
            </h2>
            <p style={{ margin: 0, fontSize: '12.5px', color: 'var(--ink-secondary)', lineHeight: 1.45 }}>
              Evaluated against 2FA configuration, phonebook sync exposure, and profile audit logs.
            </p>
          </div>

          <div style={{ textAlign: 'center', flexShrink: 0 }}>
            <div
              style={{
                width: '62px',
                height: '62px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: 'var(--font-display)',
                fontSize: '22px',
                fontWeight: 800,
                color: gradeStyle.color,
                backgroundColor: gradeStyle.bg,
                border: `2px solid ${gradeStyle.border}`,
                boxShadow: 'var(--shadow-xs)'
              }}
            >
              {grade}
            </div>
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '11.5px',
                fontWeight: 700,
                color: 'var(--ink-secondary)',
                marginTop: '6px'
              }}
            >
              {score} / 100
            </div>
          </div>
        </div>

        {/* Findings List */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '10px'
          }}
        >
          <span style={{ fontSize: '13.5px', fontWeight: 700, color: 'var(--ink-primary)' }}>
            Audit Findings ({findings.length})
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '20px' }}>
          {findings.map((finding, idx) => {
            const tone =
              finding.type === 'good'
                ? 'success'
                : finding.type === 'warning'
                ? 'warning'
                : 'info';
            const badgeText =
              finding.type === 'good' ? 'Passed' : finding.type === 'warning' ? 'Action' : 'Info';
            const iconColor =
              finding.type === 'good'
                ? 'var(--status-success)'
                : finding.type === 'warning'
                ? 'var(--status-warning)'
                : 'var(--status-info)';

            return (
              <div
                key={idx}
                style={{
                  padding: '12px 14px',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'var(--surface-canvas)',
                  border: '1px solid var(--border-subtle)',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '10px'
                }}
              >
                <div style={{ marginTop: '2px', flexShrink: 0, color: iconColor }}>
                  {finding.type === 'good' ? (
                    <IconCheckCircle size={16} />
                  ) : finding.type === 'warning' ? (
                    <IconAlertTriangle size={16} />
                  ) : (
                    <IconInfo size={16} />
                  )}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '8px',
                      flexWrap: 'wrap'
                    }}
                  >
                    <div style={{ fontWeight: 700, fontSize: '13px', color: 'var(--ink-primary)' }}>
                      {finding.title}
                    </div>
                    <Badge tone={tone} size="sm">
                      {badgeText}
                    </Badge>
                  </div>
                  <div
                    style={{
                      fontSize: '12.5px',
                      color: 'var(--ink-secondary)',
                      marginTop: '4px',
                      lineHeight: 1.45
                    }}
                  >
                    {finding.description}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Actionable Recommendations */}
        {recommendations.length > 0 && (
          <div>
            <div
              style={{
                fontSize: '13.5px',
                fontWeight: 700,
                color: 'var(--ink-primary)',
                marginBottom: '8px',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <IconShield size={15} />
              <span>Recommended Hardening Steps</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {recommendations.map((rec, idx) => (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '8px',
                    padding: '10px 12px',
                    backgroundColor: 'var(--surface-subtle)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 'var(--radius-sm)',
                    fontSize: '12.5px',
                    color: 'var(--ink-primary)',
                    fontWeight: 500,
                    lineHeight: 1.45
                  }}
                >
                  <span style={{ color: 'var(--brand-primary)', marginTop: '2px', flexShrink: 0 }}>
                    <IconCheckCircle size={14} />
                  </span>
                  <span>{rec}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </ModalBody>
    </Modal>
  );
}
