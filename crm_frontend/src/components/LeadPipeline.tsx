import React, { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  Building2,
  CalendarClock,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleDollarSign,
  Clock3,
  Mail,
  Phone,
  Plus,
  RefreshCw,
  Search,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { customerService } from '../services/api';
import { propertyService } from '../services/propertyService';
import {
  CustomerResponse,
  LeadPipelineUpdateRequest,
  LeadPriority,
  LeadStage,
  PaginatedResponse,
  PropertyResponse,
} from '../types';

const stages = [
  LeadStage.NEW,
  LeadStage.CONTACTED,
  LeadStage.QUALIFIED,
  LeadStage.VIEWING,
  LeadStage.OFFER,
  LeadStage.WON,
  LeadStage.LOST,
];

const stageDescriptions: Record<LeadStage, string> = {
  [LeadStage.NEW]: 'New enquiries',
  [LeadStage.CONTACTED]: 'First contact made',
  [LeadStage.QUALIFIED]: 'Ready for next steps',
  [LeadStage.VIEWING]: 'Property appointments',
  [LeadStage.OFFER]: 'Offers in progress',
  [LeadStage.WON]: 'Successfully closed',
  [LeadStage.LOST]: 'Closed or inactive',
};

const stageClassNames: Record<LeadStage, string> = {
  [LeadStage.NEW]: 'pipeline-stage-new',
  [LeadStage.CONTACTED]: 'pipeline-stage-contacted',
  [LeadStage.QUALIFIED]: 'pipeline-stage-qualified',
  [LeadStage.VIEWING]: 'pipeline-stage-viewing',
  [LeadStage.OFFER]: 'pipeline-stage-offer',
  [LeadStage.WON]: 'pipeline-stage-won',
  [LeadStage.LOST]: 'pipeline-stage-lost',
};

const formatLabel = (value: string) =>
  value.toLowerCase().replace(/_/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());

const formatCurrency = (value: number | string | null | undefined) => {
  if (value === null || value === undefined || value === '') return '—';
  const amount = Number(value);
  if (!Number.isFinite(amount)) return '—';
  return new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);
};

const toLocalInputValue = (value?: string | null) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (part: number) => String(part).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

const toApiDateTime = (value: string) => value || null;

const getErrorMessage = (error: unknown) => {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message || error.message;
  }
  return error instanceof Error ? error.message : 'Something went wrong. Please try again.';
};

const getLeadStage = (lead: CustomerResponse) => lead.leadStage || LeadStage.NEW;
const getLeadPriority = (lead: CustomerResponse) => lead.leadPriority || LeadPriority.NORMAL;

interface LeadCardProps {
  lead: CustomerResponse;
  properties: PropertyResponse[];
  saving: boolean;
  onMove: (lead: CustomerResponse, stage: LeadStage) => void;
  onSave: (lead: CustomerResponse, update: LeadPipelineUpdateRequest) => void;
}

const LeadCard: React.FC<LeadCardProps> = ({ lead, properties, saving, onMove, onSave }) => {
  const [priority, setPriority] = useState(getLeadPriority(lead));
  const [followUp, setFollowUp] = useState(toLocalInputValue(lead.nextFollowUpAt));
  const [estimatedValue, setEstimatedValue] = useState(
    lead.estimatedValue === null || lead.estimatedValue === undefined
      ? ''
      : String(lead.estimatedValue)
  );
  const [propertyId, setPropertyId] = useState(
    lead.interestedPropertyId ? String(lead.interestedPropertyId) : ''
  );
  const currentStage = getLeadStage(lead);
  const isFollowUpOverdue = !!lead.nextFollowUpAt
    && new Date(lead.nextFollowUpAt).getTime() < Date.now()
    && currentStage !== LeadStage.WON
    && currentStage !== LeadStage.LOST;

  const saveDetails = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsedValue = estimatedValue.trim() === '' ? null : Number(estimatedValue);
    if (parsedValue !== null && (!Number.isFinite(parsedValue) || parsedValue < 0)) return;

    onSave(lead, {
      stage: currentStage,
      priority,
      nextFollowUpAt: toApiDateTime(followUp),
      estimatedValue: parsedValue,
      interestedPropertyId: propertyId ? Number(propertyId) : null,
    });
  };

  return (
    <article
      className="pipeline-lead-card"
      draggable
      onDragStart={(event) => {
        event.dataTransfer.effectAllowed = 'move';
        event.dataTransfer.setData('text/plain', String(lead.id));
      }}
      aria-label={`${lead.firstName} ${lead.lastName}, ${formatLabel(currentStage)} lead`}
    >
      <div className="pipeline-lead-card-top">
        <div className="pipeline-avatar" aria-hidden="true">
          {(lead.firstName[0] || '').toUpperCase()}{(lead.lastName[0] || '').toUpperCase()}
        </div>
        <div className="pipeline-lead-name">
          <strong>{lead.firstName} {lead.lastName}</strong>
          {lead.company && <span>{lead.company}</span>}
        </div>
        <span className={`pipeline-priority pipeline-priority-${getLeadPriority(lead).toLowerCase()}`}>
          {formatLabel(getLeadPriority(lead))}
        </span>
      </div>

      <div className="pipeline-contact-links">
        {lead.email && (
          <a href={`mailto:${lead.email}`} aria-label={`Email ${lead.firstName} ${lead.lastName}`}>
            <Mail size={14} /> <span>{lead.email}</span>
          </a>
        )}
        {lead.phone && (
          <a href={`tel:${lead.phone}`} aria-label={`Call ${lead.firstName} ${lead.lastName}`}>
            <Phone size={14} /> <span>{lead.phone}</span>
          </a>
        )}
      </div>

      <div className="pipeline-card-meta">
        <div className={isFollowUpOverdue ? 'pipeline-follow-up overdue' : 'pipeline-follow-up'}>
          {isFollowUpOverdue ? <AlertCircle size={15} /> : <CalendarClock size={15} />}
          <span>
            {lead.nextFollowUpAt
              ? `${isFollowUpOverdue ? 'Overdue · ' : ''}${new Date(lead.nextFollowUpAt).toLocaleString(undefined, {
                month: 'short',
                day: 'numeric',
                hour: 'numeric',
                minute: '2-digit',
              })}`
              : 'No follow-up set'}
          </span>
        </div>
        {lead.estimatedValue !== null && lead.estimatedValue !== undefined && (
          <div className="pipeline-deal-value">
            <CircleDollarSign size={15} /> {formatCurrency(lead.estimatedValue)}
          </div>
        )}
      </div>

      {lead.interestedPropertyTitle && (
        <div className="pipeline-interested-property">
          <Building2 size={15} />
          <span>{lead.interestedPropertyTitle}</span>
        </div>
      )}
      {lead.leadSource && <div className="pipeline-source">Source: {lead.leadSource}</div>}

      <label className="pipeline-move-label" htmlFor={`stage-${lead.id}`}>Move lead</label>
      <select
        id={`stage-${lead.id}`}
        className="form-input pipeline-stage-select"
        value={currentStage}
        disabled={saving}
        onChange={(event) => onMove(lead, event.target.value as LeadStage)}
      >
        {stages.map((stage) => <option key={stage} value={stage}>{formatLabel(stage)}</option>)}
      </select>

      <details className="pipeline-edit-details">
        <summary>Edit priority & follow-up</summary>
        <form onSubmit={saveDetails} className="pipeline-edit-form">
          <label>
            Priority
            <select
              className="form-input"
              value={priority}
              onChange={(event) => setPriority(event.target.value as LeadPriority)}
            >
              {Object.values(LeadPriority).map((value) => (
                <option key={value} value={value}>{formatLabel(value)}</option>
              ))}
            </select>
          </label>
          <label>
            Follow-up
            <input
              className="form-input"
              type="datetime-local"
              value={followUp}
              onChange={(event) => setFollowUp(event.target.value)}
            />
          </label>
          <label>
            Expected deal value
            <input
              className="form-input"
              type="number"
              min="0"
              step="1000"
              inputMode="decimal"
              value={estimatedValue}
              onChange={(event) => setEstimatedValue(event.target.value)}
              placeholder="Optional"
            />
          </label>
          <label>
            Interested property
            <select
              className="form-input"
              value={propertyId}
              onChange={(event) => setPropertyId(event.target.value)}
            >
              <option value="">Not linked</option>
              {properties.map((property) => (
                <option key={property.id} value={property.id}>
                  {property.title} · {property.city}
                </option>
              ))}
            </select>
          </label>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving…' : 'Save lead details'}
          </button>
        </form>
      </details>
    </article>
  );
};

const LeadPipeline: React.FC = () => {
  const [pageData, setPageData] = useState<PaginatedResponse<CustomerResponse> | null>(null);
  const [stats, setStats] = useState<Awaited<ReturnType<typeof customerService.getLeadPipelineStats>> | null>(null);
  const [properties, setProperties] = useState<PropertyResponse[]>([]);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<LeadPriority | ''>('');
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [savingIds, setSavingIds] = useState<number[]>([]);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setPage(0);
      setSearch(searchInput.trim());
    }, 250);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    let active = true;
    const loadPipeline = async () => {
      try {
        setLoading(true);
        setError('');
        const [leadsResponse, statsResponse, propertiesResponse] = await Promise.all([
          customerService.getLeadPipeline(search, priorityFilter || undefined, page),
          customerService.getLeadPipelineStats(),
          propertyService.getAllProperties(),
        ]);
        if (active) {
          setPageData(leadsResponse);
          setStats(statsResponse);
          setProperties(propertiesResponse);
        }
      } catch (loadError) {
        if (active) setError(getErrorMessage(loadError));
      } finally {
        if (active) setLoading(false);
      }
    };
    loadPipeline();
    return () => { active = false; };
  }, [search, priorityFilter, page, refreshKey]);

  const leadsByStage = useMemo(() => {
    const groups = new Map<LeadStage, CustomerResponse[]>();
    stages.forEach((stage) => groups.set(stage, []));
    (pageData?.content || []).forEach((lead) => {
      const stage = getLeadStage(lead);
      groups.get(stage)?.push(lead);
    });
    return groups;
  }, [pageData]);

  const persistUpdate = useCallback(async (lead: CustomerResponse, update: LeadPipelineUpdateRequest) => {
    setSavingIds((current) => current.includes(lead.id) ? current : [...current, lead.id]);
    setError('');
    setNotice('');
    try {
      const updated = await customerService.updateLeadPipeline(lead.id, update);
      setPageData((current) => current ? {
        ...current,
        content: current.content.map((item) => item.id === updated.id ? updated : item),
      } : current);
      setNotice(`${updated.firstName} ${updated.lastName}'s lead details were saved.`);
      void customerService.getLeadPipeline(search, priorityFilter || undefined, page)
        .then(setPageData)
        .catch(() => setError('Lead saved, but the latest pipeline results could not be refreshed.'));
      void customerService.getLeadPipelineStats()
        .then(setStats)
        .catch(() => setError('Lead saved, but the pipeline summary could not be refreshed.'));
    } catch (saveError) {
      setError(getErrorMessage(saveError));
    } finally {
      setSavingIds((current) => current.filter((id) => id !== lead.id));
    }
  }, [page, priorityFilter, search]);

  const moveLead = (lead: CustomerResponse, stage: LeadStage) => {
    if (stage === getLeadStage(lead)) return;
    persistUpdate(lead, {
      stage,
      priority: getLeadPriority(lead),
      nextFollowUpAt: lead.nextFollowUpAt || null,
      estimatedValue: lead.estimatedValue === null || lead.estimatedValue === undefined
        ? null
        : Number(lead.estimatedValue),
      interestedPropertyId: lead.interestedPropertyId || null,
    });
  };

  const handleDrop = (event: React.DragEvent<HTMLElement>, stage: LeadStage) => {
    event.preventDefault();
    const leadId = Number(event.dataTransfer.getData('text/plain'));
    const lead = pageData?.content.find((item) => item.id === leadId);
    if (lead) moveLead(lead, stage);
  };

  const openValue = Number(stats?.openPipelineValue || 0);

  return (
    <main className="pipeline-page">
      <header className="pipeline-header">
        <div className="pipeline-header-inner">
          <div>
            <p className="pipeline-eyebrow">Revenue workspace</p>
            <h1>Lead pipeline</h1>
            <p className="pipeline-subtitle">A clear view of every relationship, next step, and opportunity.</p>
          </div>
          <Link to="/customers?new=true" className="btn btn-primary pipeline-create-button">
            <Plus size={17} /> Add customer
          </Link>
        </div>
      </header>

      <div className="pipeline-content">
        {stats && (
          <section className="pipeline-metrics" aria-label="Pipeline overview">
            <div className="pipeline-metric">
              <span className="pipeline-metric-icon"><Users size={19} /></span>
              <div><span>Total tracked leads</span><strong>{stats.totalLeads}</strong></div>
            </div>
            <div className="pipeline-metric">
              <span className="pipeline-metric-icon value"><CircleDollarSign size={19} /></span>
              <div><span>Open pipeline value</span><strong>{formatCurrency(openValue)}</strong></div>
            </div>
            <div className={`pipeline-metric ${stats.overdueFollowUps > 0 ? 'pipeline-metric-alert' : ''}`}>
              <span className="pipeline-metric-icon follow-up"><Clock3 size={19} /></span>
              <div><span>Overdue follow-ups</span><strong>{stats.overdueFollowUps}</strong></div>
            </div>
            <div className="pipeline-metric">
              <span className="pipeline-metric-icon won"><Check size={19} /></span>
              <div><span>Closed won</span><strong>{stats.stageCounts[LeadStage.WON] || 0}</strong></div>
            </div>
            <div className="pipeline-metric">
              <span className="pipeline-metric-icon won"><ArrowUp size={19} /></span>
              <div><span>Win rate</span><strong>{Number(stats.conversionRate).toFixed(1)}%</strong></div>
            </div>
          </section>
        )}

        <section className="pipeline-board-panel">
          <div className="pipeline-toolbar">
            <div>
              <h2>Opportunities</h2>
              <p>{pageData?.totalElements || 0} leads · drag a card or use its stage selector to move it</p>
            </div>
            <div className="pipeline-filters">
              <label className="pipeline-search">
                <Search size={17} />
                <input
                  type="search"
                  value={searchInput}
                  onChange={(event) => setSearchInput(event.target.value)}
                  placeholder="Search leads"
                  aria-label="Search leads by name, email, or company"
                />
              </label>
              <select
                className="form-input pipeline-priority-filter"
                aria-label="Filter by priority"
                value={priorityFilter}
                onChange={(event) => {
                  setPriorityFilter(event.target.value as LeadPriority | '');
                  setPage(0);
                }}
              >
                <option value="">All priorities</option>
                {Object.values(LeadPriority).map((priority) => (
                  <option value={priority} key={priority}>{formatLabel(priority)} priority</option>
                ))}
              </select>
              <button
                type="button"
                className="btn btn-secondary pipeline-refresh"
                onClick={() => setRefreshKey((current) => current + 1)}
                disabled={loading}
                aria-label="Refresh pipeline"
              >
                <RefreshCw size={16} />
              </button>
            </div>
          </div>

          {error && (
            <div className="alert alert-error pipeline-alert" role="alert">
              <span>{error}</span>
              <button type="button" className="btn btn-secondary" onClick={() => setRefreshKey((key) => key + 1)}>
                Try again
              </button>
            </div>
          )}
          {notice && <div className="alert alert-success pipeline-alert" role="status">{notice}</div>}

          {loading && !pageData ? (
            <div className="pipeline-loading"><div className="spinner" /><p>Loading your pipeline…</p></div>
          ) : pageData && pageData.totalElements === 0 ? (
            <div className="pipeline-empty">
              <span><Users size={24} /></span>
              <h3>{search ? 'No matching leads' : 'Your pipeline is ready'}</h3>
              <p>{search ? 'Try another search, or clear the search field.' : 'Add a customer to start tracking their journey from enquiry to close.'}</p>
              {!search && <Link to="/customers?new=true" className="btn btn-primary"><Plus size={16} /> Add your first customer</Link>}
            </div>
          ) : (
            <div className={`pipeline-board ${loading ? 'pipeline-board-loading' : ''}`} aria-busy={loading}>
              {stages.map((stage) => {
                const stageLeads = leadsByStage.get(stage) || [];
                return (
                  <section
                    className={`pipeline-column ${stageClassNames[stage]}`}
                    key={stage}
                    onDragOver={(event) => {
                      event.preventDefault();
                      event.dataTransfer.dropEffect = 'move';
                    }}
                    onDrop={(event) => handleDrop(event, stage)}
                    aria-label={`${formatLabel(stage)} stage`}
                  >
                    <header className="pipeline-column-header">
                      <div>
                        <div className="pipeline-column-title">
                          <span className="pipeline-stage-dot" />
                          <h3>{formatLabel(stage)}</h3>
                          <span className="pipeline-column-count">{stats?.stageCounts[stage] ?? stageLeads.length}</span>
                        </div>
                        <p>{stageDescriptions[stage]}</p>
                      </div>
                      {stageLeads.length > 0 && (
                        <span className="pipeline-column-value">
                          {formatCurrency(stats?.stageValues?.[stage] ?? stageLeads.reduce(
                            (sum, lead) => sum + Number(lead.estimatedValue || 0),
                            0
                          ))}
                        </span>
                      )}
                    </header>
                    <div className="pipeline-column-cards">
                      {stageLeads.length === 0 ? (
                        <div className="pipeline-column-empty">Drop leads here</div>
                      ) : stageLeads.map((lead) => (
                        <LeadCard
                          key={lead.id}
                          lead={lead}
                          properties={properties}
                          saving={savingIds.includes(lead.id)}
                          onMove={moveLead}
                          onSave={persistUpdate}
                        />
                      ))}
                    </div>
                  </section>
                );
              })}
            </div>
          )}

          {pageData && pageData.totalPages > 1 && (
            <div className="pipeline-pagination">
              <span>
                Showing {pageData.number * pageData.size + 1}–{Math.min((pageData.number + 1) * pageData.size, pageData.totalElements)} of {pageData.totalElements}
              </span>
              <div>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setPage((current) => Math.max(0, current - 1))}
                  disabled={pageData.first || loading}
                  aria-label="Previous page"
                ><ChevronLeft size={17} /> Previous</button>
                <span>Page {pageData.number + 1} of {pageData.totalPages}</span>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setPage((current) => Math.min(pageData.totalPages - 1, current + 1))}
                  disabled={pageData.last || loading}
                  aria-label="Next page"
                >Next <ChevronRight size={17} /></button>
              </div>
            </div>
          )}
        </section>

        <p className="pipeline-footnote">
          <ArrowUp size={14} /> Keep follow-ups current to make the pipeline forecast more useful.
          <ArrowDown size={14} /> Closed won and lost leads are excluded from open pipeline value.
        </p>
      </div>
    </main>
  );
};

export default LeadPipeline;
