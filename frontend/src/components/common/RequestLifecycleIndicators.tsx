import React from 'react';
import { useTranslation } from 'react-i18next';
import { Check, Circle, XCircle } from 'lucide-react';
import type { EmployeeAssetRequest } from '@/types/employeePortal';
import { isRequestReviewed, isRequestActionTaken, isRequestResolved } from '@/types/employeePortal';
import { REQUEST_LIFECYCLE_INDICATORS_CONSTANTS } from '@/components/common/constants/RequestLifecycleIndicators.constants';

export interface RequestLifecycleIndicatorsProps {
  request: EmployeeAssetRequest;
  size?: 'sm' | 'md' | 'lg';
  showLabels?: boolean;
  className?: string;
  variant?: 'stepper' | 'badges';
}

/**
 * @description: Modular, real-time lifecycle progress indicators displaying the four stages:
 * 1. "Request" (active when request is submitted)
 * 2. "Review" (checked when Admin/Manager views/accepts the request)
 * 3. "Action" (checked when Admin/Manager takes action)
 * 4. "Resolve" (checked when request is fully completed)
 */
export const RequestLifecycleIndicators: React.FC<RequestLifecycleIndicatorsProps> = ({
  request,
  size = REQUEST_LIFECYCLE_INDICATORS_CONSTANTS.DEFAULTS.SIZE,
  showLabels = REQUEST_LIFECYCLE_INDICATORS_CONSTANTS.DEFAULTS.SHOW_LABELS,
  className = '',
  variant = REQUEST_LIFECYCLE_INDICATORS_CONSTANTS.DEFAULTS.VARIANT,
}) => {
  const { t: translateRequest } = useTranslation('request');
  const isReviewed = isRequestReviewed(request);
  const isActionTaken = isRequestActionTaken(request);
  const isResolved = isRequestResolved(request);
  const isRejected = request.status === 'REJECTED' || request.isRejected;

  const { STYLES, SIZES, STAGE_KEYS, LABELS, TOOLTIP_TEMPLATES } =
    REQUEST_LIFECYCLE_INDICATORS_CONSTANTS;

  if (isRejected) {
    return (
      <div className={`${STYLES.REJECTED_BADGE} ${className}`}>
        <XCircle className={STYLES.REJECTED_ICON_SIZE} />
        <span>
          {translateRequest('indicators.rejected', {
            defaultValue: LABELS.REJECTED,
          })}
        </span>
      </div>
    );
  }

  // Stepper representation matching the design layout
  if (variant === REQUEST_LIFECYCLE_INDICATORS_CONSTANTS.DEFAULTS.VARIANT) {
    const steps = [
      {
        key: STAGE_KEYS.REQUEST,
        label: translateRequest('indicators.request', { defaultValue: LABELS.REQUEST }),
        isDone: true,
        tooltip: translateRequest('indicators.submittedOn', {
          date: request.createdAt
            ? new Date(request.createdAt).toLocaleDateString()
            : translateRequest('indicators.initial', { defaultValue: LABELS.INITIAL }),
          defaultValue: TOOLTIP_TEMPLATES.SUBMITTED_ON(
            request.createdAt ? new Date(request.createdAt).toLocaleDateString() : LABELS.INITIAL,
          ),
        }),
      },
      {
        key: STAGE_KEYS.REVIEW,
        label: translateRequest('indicators.review', { defaultValue: LABELS.REVIEW }),
        isDone: isReviewed,
        tooltip: isReviewed
          ? request.reviewedBy
            ? translateRequest('indicators.reviewedBy', {
                date: request.reviewedAt
                  ? new Date(request.reviewedAt).toLocaleDateString()
                  : LABELS.COMPLETE,
                by: request.reviewedBy,
                defaultValue: TOOLTIP_TEMPLATES.REVIEWED_BY(
                  request.reviewedAt
                    ? new Date(request.reviewedAt).toLocaleDateString()
                    : LABELS.COMPLETE,
                  request.reviewedBy,
                ),
              })
            : translateRequest('indicators.reviewedOn', {
                date: request.reviewedAt
                  ? new Date(request.reviewedAt).toLocaleDateString()
                  : LABELS.COMPLETE,
                defaultValue: TOOLTIP_TEMPLATES.REVIEWED_ON(
                  request.reviewedAt
                    ? new Date(request.reviewedAt).toLocaleDateString()
                    : LABELS.COMPLETE,
                ),
              })
          : translateRequest('indicators.pendingReview', {
              defaultValue: LABELS.PENDING_IT_REVIEW,
            }),
      },
      {
        key: STAGE_KEYS.ACTION,
        label: translateRequest('indicators.action', { defaultValue: LABELS.ACTION }),
        isDone: isActionTaken,
        tooltip: isActionTaken
          ? request.actionTakenBy
            ? translateRequest('indicators.actionTakenBy', {
                date: request.actionTakenAt
                  ? new Date(request.actionTakenAt).toLocaleDateString()
                  : LABELS.COMPLETE,
                by: request.actionTakenBy,
                defaultValue: TOOLTIP_TEMPLATES.ACTION_TAKEN_BY(
                  request.actionTakenAt
                    ? new Date(request.actionTakenAt).toLocaleDateString()
                    : LABELS.COMPLETE,
                  request.actionTakenBy,
                ),
              })
            : translateRequest('indicators.actionTakenOn', {
                date: request.actionTakenAt
                  ? new Date(request.actionTakenAt).toLocaleDateString()
                  : LABELS.COMPLETE,
                defaultValue: TOOLTIP_TEMPLATES.ACTION_TAKEN_ON(
                  request.actionTakenAt
                    ? new Date(request.actionTakenAt).toLocaleDateString()
                    : LABELS.COMPLETE,
                ),
              })
          : translateRequest('indicators.actionPending', {
              defaultValue: LABELS.ACTION_PENDING,
            }),
      },
      {
        key: STAGE_KEYS.RESOLVE,
        label: translateRequest('indicators.resolve', { defaultValue: LABELS.RESOLVE }),
        isDone: isResolved,
        tooltip: isResolved
          ? request.resolvedBy
            ? translateRequest('indicators.resolvedBy', {
                date: request.resolvedAt
                  ? new Date(request.resolvedAt).toLocaleDateString()
                  : LABELS.COMPLETE,
                by: request.resolvedBy,
                defaultValue: TOOLTIP_TEMPLATES.RESOLVED_BY(
                  request.resolvedAt
                    ? new Date(request.resolvedAt).toLocaleDateString()
                    : LABELS.COMPLETE,
                  request.resolvedBy,
                ),
              })
            : translateRequest('indicators.resolvedOn', {
                date: request.resolvedAt
                  ? new Date(request.resolvedAt).toLocaleDateString()
                  : LABELS.COMPLETE,
                defaultValue: TOOLTIP_TEMPLATES.RESOLVED_ON(
                  request.resolvedAt
                    ? new Date(request.resolvedAt).toLocaleDateString()
                    : LABELS.COMPLETE,
                ),
              })
          : translateRequest('indicators.resolutionPending', {
              defaultValue: LABELS.RESOLUTION_PENDING,
            }),
      },
    ];

    const dotSize = SIZES.DOT[size];
    const topOffset = SIZES.TOP_OFFSET[size];

    return (
      <div className={`${STYLES.STEPPER_CONTAINER} ${className}`}>
        {steps.map((step, stepIndex) => {
          const isNextDone = stepIndex < steps.length - 1 && steps[stepIndex + 1].isDone;

          return (
            <div key={step.key} title={step.tooltip} className={STYLES.STEP_ITEM}>
              {/* Connecting line to the next step */}
              {stepIndex < steps.length - 1 && (
                <div
                  className={`${STYLES.STEPPER_LINE_BASE} ${topOffset} ${
                    isNextDone ? STYLES.STEPPER_LINE_ACTIVE : STYLES.STEPPER_LINE_INACTIVE
                  }`}
                />
              )}

              {/* Node indicator */}
              <div className={STYLES.NODE_WRAPPER}>
                {step.isDone ? (
                  <span className={`${dotSize} ${STYLES.DOT_DONE}`} />
                ) : (
                  <span className={`${dotSize} ${STYLES.DOT_PENDING}`} />
                )}
              </div>

              {/* Label */}
              {showLabels && (
                <span
                  className={`${STYLES.LABEL_BASE} ${SIZES.LABEL_TEXT[size]} ${
                    step.isDone ? STYLES.LABEL_DONE : STYLES.LABEL_PENDING
                  }`}
                >
                  {step.label}
                </span>
              )}
            </div>
          );
        })}
      </div>
    );
  }

  // Fallback / alternate badge variant
  const stages = [
    {
      key: STAGE_KEYS.REVIEWED,
      label: translateRequest('indicators.reviewed', { defaultValue: LABELS.REVIEWED }),
      isDone: isReviewed,
      timestamp: request.reviewedAt,
      by: request.reviewedBy,
    },
    {
      key: STAGE_KEYS.ACTION_TAKEN,
      label: translateRequest('indicators.actionTaken', { defaultValue: LABELS.ACTION_TAKEN }),
      isDone: isActionTaken,
      timestamp: request.actionTakenAt,
      by: request.actionTakenBy,
    },
    {
      key: STAGE_KEYS.RESOLVE,
      label: translateRequest('indicators.resolved', { defaultValue: LABELS.RESOLVED }),
      isDone: isResolved,
      timestamp: request.resolvedAt,
      by: request.resolvedBy,
    },
  ];

  const textSize = SIZES.BADGE_TEXT[size];
  const padSize = SIZES.BADGE_PADDING[size];

  return (
    <div className={`${STYLES.BADGES_CONTAINER} ${className}`}>
      {stages.map((stage, stageIndex) => {
        return (
          <React.Fragment key={stage.key}>
            {stageIndex > 0 && (
              <div
                className={`${STYLES.BADGE_LINE_BASE} ${
                  stage.isDone ? STYLES.BADGE_LINE_ACTIVE : STYLES.BADGE_LINE_INACTIVE
                }`}
              />
            )}

            <div
              className={`${STYLES.BADGE_BASE} ${padSize} ${textSize} ${
                stage.isDone ? STYLES.BADGE_DONE : STYLES.BADGE_PENDING
              }`}
              title={
                stage.isDone
                  ? stage.by
                    ? translateRequest('indicators.reviewedBy', {
                        date: stage.timestamp
                          ? new Date(stage.timestamp).toLocaleDateString()
                          : LABELS.COMPLETE,
                        by: stage.by,
                        defaultValue: TOOLTIP_TEMPLATES.BADGE_TOOLTIP_DONE_BY(
                          stage.label,
                          stage.timestamp
                            ? new Date(stage.timestamp).toLocaleDateString()
                            : LABELS.COMPLETE,
                          stage.by,
                        ),
                      })
                    : TOOLTIP_TEMPLATES.BADGE_TOOLTIP_DONE(
                        stage.label,
                        stage.timestamp
                          ? new Date(stage.timestamp).toLocaleDateString()
                          : LABELS.COMPLETE,
                      )
                  : TOOLTIP_TEMPLATES.BADGE_TOOLTIP_PENDING(
                      stage.label,
                      translateRequest('indicators.pending', { defaultValue: LABELS.PENDING }),
                    )
              }
            >
              {stage.isDone ? (
                <span className={STYLES.CHECK_ICON_WRAPPER}>
                  <Check className={STYLES.CHECK_ICON} />
                </span>
              ) : (
                <Circle className={STYLES.PENDING_CIRCLE_ICON} />
              )}

              {showLabels && <span>{stage.label}</span>}
            </div>
          </React.Fragment>
        );
      })}
    </div>
  );
};
