import React, { useState, useMemo, useEffect } from 'react';
import {
  AlertTriangle, ArrowRight, ArrowUpRight, Bell, Building2,
  CheckCircle2, ChevronRight, ClipboardList, Clock, Globe,
  HeartHandshake, Layers, LayoutDashboard, LayoutGrid, LogOut,
  Mail, MapPin, Menu, Package, Plus, Radio, Search, Settings,
  ShieldAlert, ShieldCheck, Table as TableIcon, Truck, Upload,
  Users, X, BarChart3
} from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { fetchFromApi, patchToApi, postToApi } from './services/api';
import EntryPage, { EntryField } from './EntryPage';

type WorkspaceRecord = { id: string; [key: string]: unknown };

const mergeSeededRecords = <T extends { id: string }>(remote: Array<Partial<T> & { id: string }>, seeds: T[]) =>
  remote.map(record => ({ ...seeds.find(seed => seed.id === record.id), ...record })) as T[];

const INITIAL_NGOS = [
  {
    id: 'ngo-1',
    name: 'HopeBridge Foundation',
    initials: 'HB',
    regNumber: 'NGO-BD-2019-4421',
    type: 'Humanitarian & Relief',
    district: 'Dhaka',
    focusAreas: ['Education', 'Emergency Relief', 'Clean Water'],
    verified: true,
    status: 'Verified',
    activeCampaigns: 6,
    volunteers: 184,
    email: 'contact@hopebridge.org.bd',
    phone: '+880 1711-234567',
    description: 'Coordinating community resilience programs, clean water access, and rapid flood response across Dhaka and Sylhet.'
  },
  {
    id: 'ngo-2',
    name: 'Sylhet Aid Collective',
    initials: 'SA',
    regNumber: 'NGO-BD-2021-8810',
    type: 'Disaster Response',
    district: 'Sylhet',
    focusAreas: ['Emergency Relief', 'Food Security', 'Shelter'],
    verified: true,
    status: 'Verified',
    activeCampaigns: 4,
    volunteers: 142,
    email: 'ops@sylhetaid.org',
    phone: '+880 1812-334455',
    description: 'Grassroots disaster response network operating rescue boats, dry food distribution, and temporary shelters in Sylhet & Sunamganj.'
  },
  {
    id: 'ngo-3',
    name: 'CoastalCare Initiative',
    initials: 'CC',
    regNumber: 'NGO-BD-2018-1192',
    type: 'Healthcare & Climate',
    district: "Cox's Bazar",
    focusAreas: ['Healthcare', 'Climate Action', 'Clean Water'],
    verified: true,
    status: 'Verified',
    activeCampaigns: 5,
    volunteers: 96,
    email: 'hello@coastalcare.org',
    phone: '+880 1911-889900',
    description: 'Deploying mobile medical clinics and cyclone preparedness training for vulnerable coastal communities.'
  },
  {
    id: 'ngo-4',
    name: 'Sundarban Relief Trust',
    initials: 'SR',
    regNumber: 'NGO-BD-2024-9032',
    type: 'Community Welfare',
    district: 'Khulna',
    focusAreas: ['Shelter', 'Food Security', 'Livelihood'],
    verified: false,
    status: 'Pending',
    activeCampaigns: 2,
    volunteers: 45,
    email: 'admin@sundarbantrust.org',
    phone: '+880 1755-667788',
    description: 'Supporting salinity-affected villages in southern Khulna with potable water plants and resilient housing.'
  },
  {
    id: 'ngo-5',
    name: 'Grameen Health Alliance',
    initials: 'GH',
    regNumber: 'NGO-BD-2017-5501',
    type: 'Medical NGO',
    district: 'Rajshahi',
    focusAreas: ['Healthcare', 'Nutrition', 'Maternal Care'],
    verified: true,
    status: 'Verified',
    activeCampaigns: 7,
    volunteers: 210,
    email: 'info@grameenhealth.org',
    phone: '+880 1713-998877',
    description: 'Delivering essential medicines, mobile diagnostics, and nutrition packs to rural families across northern Bangladesh.'
  },
  {
    id: 'ngo-6',
    name: 'UrbanYouth Solidarity',
    initials: 'UY',
    regNumber: 'NGO-BD-2025-1204',
    type: 'Youth Volunteer Network',
    district: 'Dhaka',
    focusAreas: ['Education', 'Emergency Relief', 'Youth'],
    verified: false,
    status: 'Pending',
    activeCampaigns: 3,
    volunteers: 320,
    email: 'team@urbanyouth.org.bd',
    phone: '+880 1611-223344',
    description: 'Mobilizing university volunteers for winter blanket drives, blood donation camps, and emergency logistics.'
  }
];

const INITIAL_COLLABORATIONS = [
  {
    id: 'col-1',
    title: 'Sylhet Safe Drinking Water Grid',
    leadOrg: 'HopeBridge Foundation',
    partners: ['Sylhet Aid Collective', 'Grameen Health Alliance'],
    status: 'Active',
    progress: 72,
    objectives: 'Install 40 solar-powered water purification units across flood-affected upazilas in Sylhet and Sunamganj.',
    responsibilities: [
      { org: 'HopeBridge Foundation', role: 'Lead Coordination & Funding' },
      { org: 'Sylhet Aid Collective', role: 'Field Logistics & Boat Transport' },
      { org: 'Grameen Health Alliance', role: 'Water Quality Testing & Health Audits' }
    ],
    timeline: [
      { date: 'Dec 28, 2026', text: '28 of 40 purification units successfully installed.' },
      { date: 'Dec 18, 2026', text: 'Water quality verification completed for Companiganj hub.' },
      { date: 'Dec 05, 2026', text: 'Joint MoU signed by all three partner organizations.' }
    ]
  },
  {
    id: 'col-2',
    title: 'Winter Warmth Drive 2026',
    leadOrg: 'Grameen Health Alliance',
    partners: ['HopeBridge Foundation'],
    status: 'Pending',
    progress: 15,
    objectives: 'Distribute 12,000 thermal blankets and warm jackets to elderly and low-income families in northern districts.',
    responsibilities: [
      { org: 'Grameen Health Alliance', role: 'Beneficiary Registry & Distribution' },
      { org: 'HopeBridge Foundation', role: 'Supply Chain & Volunteer Mobilization' }
    ],
    timeline: [
      { date: 'Dec 29, 2026', text: 'Collaboration invitation sent to HopeBridge Foundation.' }
    ]
  }
];

const INITIAL_CAMPAIGNS = [
  {
    id: 'cmp-1',
    title: 'Sylhet Monsoon Clean Water Initiative',
    category: 'Clean Water',
    location: 'Sylhet & Sunamganj',
    status: 'Active',
    priority: 'High',
    targetBeneficiaries: 15000,
    reached: 11200,
    startDate: '2026-10-15',
    endDate: '2027-01-30',
    leadOrg: 'HopeBridge Foundation',
    description: 'Providing emergency water purification tablets, portable filters, and safe drinking water tankers.',
    requiredResources: ['Drinking Water', 'Transport', 'Medical Equipment'],
    partners: ['Sylhet Aid Collective', 'Grameen Health Alliance']
  },
  {
    id: 'cmp-2',
    title: 'Winter Blanket Distribution 2026',
    category: 'Shelter',
    location: 'Rajshahi & Rangpur',
    status: 'Active',
    priority: 'Medium',
    targetBeneficiaries: 8000,
    reached: 4600,
    startDate: '2026-12-01',
    endDate: '2027-02-15',
    leadOrg: 'Grameen Health Alliance',
    description: 'Emergency winterization kits containing high-density blankets, shawls, and children sweaters.',
    requiredResources: ['Blankets', 'Clothing', 'Transport'],
    partners: ['UrbanYouth Solidarity']
  },
  {
    id: 'cmp-3',
    title: 'Coastal Mobile Medical Camp',
    category: 'Healthcare',
    location: "Cox's Bazar",
    status: 'Active',
    priority: 'High',
    targetBeneficiaries: 5500,
    reached: 3900,
    startDate: '2026-11-10',
    endDate: '2027-01-20',
    leadOrg: 'CoastalCare Initiative',
    description: 'Weekly mobile clinics providing maternal care, ORS, antibiotics, and preventive screenings.',
    requiredResources: ['Medicine', 'Medical Equipment'],
    partners: ['HopeBridge Foundation']
  }
];

const INITIAL_VOLUNTEERS = [
  { id: 'vol-1', name: 'Nadia Rahman', skills: ['Medical Aid', 'Triage'], experience: '4 years', district: 'Dhaka', availability: 'Available', contact: 'nadia.r@mail.com', status: 'Approved', campaigns: 12 },
  { id: 'vol-2', name: 'Tanvir Ahmed', skills: ['Logistics', 'Driving', 'Rescue'], experience: '3 years', district: 'Sylhet', availability: 'On Mission', contact: 'tanvir.a@mail.com', status: 'Approved', campaigns: 9 },
  { id: 'vol-3', name: 'Farhana Karim', skills: ['Coordination', 'Translation'], experience: '5 years', district: "Cox's Bazar", availability: 'Available', contact: 'farhana.k@mail.com', status: 'Approved', campaigns: 18 },
  { id: 'vol-4', name: 'Mehedi Hasan', skills: ['IT Support', 'Mapping', 'Drones'], experience: '2 years', district: 'Dhaka', availability: 'Available', contact: 'mehedi.h@mail.com', status: 'Pending', campaigns: 0 }
];

const INITIAL_RESOURCES = [
  { id: 'res-1', name: 'Emergency Family Ration Packs', category: 'Food', quantity: 2450, allocated: 1200, unit: 'packs', org: 'Sylhet Aid Collective', status: 'In Stock', updated: '2h ago' },
  { id: 'res-2', name: 'Purified Drinking Water (5L)', category: 'Drinking Water', quantity: 4800, allocated: 3100, unit: 'bottles', org: 'HopeBridge Foundation', status: 'In Stock', updated: '45m ago' },
  { id: 'res-3', name: 'ORS & Essential Antibiotic Kits', category: 'Medicine', quantity: 320, allocated: 280, unit: 'kits', org: 'Grameen Health Alliance', status: 'Low Stock', updated: '1h ago' },
  { id: 'res-4', name: 'Waterproof Tarpaulin Sheets', category: 'Shelter Materials', quantity: 140, allocated: 120, unit: 'rolls', org: 'CoastalCare Initiative', status: 'Critical', updated: '30m ago' }
];

const INITIAL_EMERGENCIES = [
  {
    id: 'emg-1',
    name: 'Sylhet Monsoon Flash Flood Response',
    type: 'Flood',
    district: 'Sylhet',
    upazila: 'Companiganj & Gowainghat',
    severity: 'Critical',
    reportedDate: '2026-12-26',
    verification: 'Verified',
    status: 'Active',
    affectedPop: 85000,
    participatingNgos: ['HopeBridge Foundation', 'Sylhet Aid Collective', 'Grameen Health Alliance'],
    requiredAssistance: ['Rescue Boats', 'Drinking Water', 'Dry Food Packs', 'Emergency Medicine'],
    description: 'Rapidly rising river levels submerged 14 union parishads. Immediate evacuation and safe water distribution are critical.'
  }
];

const COALITION_STAGES = [
  'Coalition Created',
  'Invitations Sent',
  'NGOs Joined',
  'Responsibilities Assigned',
  'Operations Active',
  'Completed'
];

const INITIAL_COALITIONS = [
  {
    id: 'coal-1',
    name: 'North-East Flood Joint Task Force',
    incidentId: 'emg-1',
    incidentName: 'Sylhet Monsoon Flash Flood Response',
    leadOrg: 'HopeBridge Foundation',
    stageIndex: 4,
    objectives: 'Eliminate duplicate relief delivery and achieve 100% safe water coverage across 14 submerged unions.',
    members: [
      { org: 'HopeBridge Foundation', initials: 'HB', verified: true, role: 'Command & Water Supply', contribution: '2,400 Water Packs', status: 'Active' },
      { org: 'Sylhet Aid Collective', initials: 'SA', verified: true, role: 'Boat Rescue & Dry Food', contribution: '8 Boats, 1,200 Rations', status: 'Active' },
      { org: 'Grameen Health Alliance', initials: 'GH', verified: true, role: 'Medical Triage & ORS', contribution: '3 Mobile Clinics', status: 'Active' }
    ]
  }
];

const INITIAL_TASKS = [
  { id: 'tsk-1', title: 'Deploy 4 rescue boats to Companiganj', ngo: 'Sylhet Aid Collective', volunteer: 'Tanvir Ahmed', deadline: '2026-12-31', priority: 'Critical', status: 'In Progress' },
  { id: 'tsk-2', title: 'Verify water quality at Shelter #12', ngo: 'Grameen Health Alliance', volunteer: 'Nadia Rahman', deadline: '2026-12-31', priority: 'High', status: 'Pending' },
  { id: 'tsk-3', title: 'Deliver 800 dry food packs to Gowainghat', ngo: 'HopeBridge Foundation', volunteer: 'Farhana Karim', deadline: '2027-01-02', priority: 'High', status: 'Accepted' }
];

const INITIAL_DISTRIBUTIONS = [
  { id: 'dist-1', date: '2026-12-29', location: 'Companiganj, Sylhet', ngo: 'Sylhet Aid Collective', item: 'Dry Food Packs', qty: 650, beneficiaries: 2600, proof: 'Verified', x: 76, y: 24 },
  { id: 'dist-2', date: '2026-12-28', location: 'Gowainghat, Sylhet', ngo: 'HopeBridge Foundation', item: 'Drinking Water (5L)', qty: 1400, beneficiaries: 4200, proof: 'Verified', x: 72, y: 28 },
  { id: 'dist-3', date: '2026-12-27', location: "Teknaf, Cox's Bazar", ngo: 'CoastalCare Initiative', item: 'Medical Kits', qty: 240, beneficiaries: 1850, proof: 'Pending', x: 82, y: 78 }
];

const INITIAL_NOTIFICATIONS = [
  { id: 'n-1', type: 'emergency', title: 'Critical Alert: Sylhet Flood Response', desc: 'Water levels rose 12cm in Companiganj. Coalition Task Force requested 500 additional water packs.', time: '12 mins ago', read: false },
  { id: 'n-2', type: 'collaboration', title: 'New Collaboration Invitation', desc: 'Grameen Health Alliance invited HopeBridge Foundation to join Winter Warmth Drive 2026.', time: '1 hour ago', read: false }
];

const PERFORMANCE_DATA = [
  { month: 'Jul', beneficiaries: 4200 },
  { month: 'Aug', beneficiaries: 6800 },
  { month: 'Sep', beneficiaries: 5900 },
  { month: 'Oct', beneficiaries: 8400 },
  { month: 'Nov', beneficiaries: 11200 },
  { month: 'Dec', beneficiaries: 14600 }
];

const CONTRIBUTION_CHART_DATA = [
  { org: 'HopeBridge', distributed: 4200, allocated: 5100 },
  { org: 'Sylhet Aid', distributed: 3800, allocated: 4400 },
  { org: 'Grameen Health', distributed: 2950, allocated: 3300 },
  { org: 'CoastalCare', distributed: 1850, allocated: 2200 }
];

const StatusBadge = ({ status }: { status: string }) => {
  const styles: Record<string, string> = {
    Verified: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Approved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Completed: 'bg-slate-100 text-slate-700 border-slate-200',
    'In Stock': 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Available: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Pending: 'bg-amber-50 text-amber-700 border-amber-200',
    'Low Stock': 'bg-amber-50 text-amber-700 border-amber-200',
    Accepted: 'bg-blue-50 text-blue-700 border-blue-200',
    'In Progress': 'bg-blue-50 text-blue-700 border-blue-200',
    'On Mission': 'bg-blue-50 text-blue-700 border-blue-200',
    High: 'bg-orange-50 text-orange-700 border-orange-200',
    Critical: 'bg-red-50 text-red-700 border-red-200',
    Medium: 'bg-amber-50 text-amber-700 border-amber-200',
    Low: 'bg-slate-100 text-slate-600 border-slate-200',
    Rejected: 'bg-red-50 text-red-700 border-red-200'
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${styles[status] || 'bg-slate-100 text-slate-700 border-slate-200'}`}>
      {status}
    </span>
  );
};

const StatCard = ({ title, value, change, icon: Icon, trend = 'up' }: any) => (
  <div className="bg-white rounded-xl border border-slate-200 p-5 hover:border-slate-300 transition-colors">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">{title}</p>
        <p className="text-2xl font-bold text-[#14213D] mt-2 tabular-nums">{value}</p>
      </div>
      <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-[#16A34A]">
        <Icon className="w-5 h-5" />
      </div>
    </div>
    {change && (
      <div className="mt-3 flex items-center text-xs">
        <span className={`font-medium ${trend === 'up' ? 'text-emerald-600' : 'text-amber-600'}`}>{change}</span>
        <span className="text-slate-400 ml-1.5">vs last month</span>
      </div>
    )}
  </div>
);

const Modal = ({ open, onClose, title, subtitle, children }: any) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-lg max-h-[90vh] flex flex-col overflow-hidden">
        <div className="flex items-start justify-between px-6 py-4 border-b border-slate-200">
          <div>
            <h3 className="text-lg font-semibold text-[#14213D]">{title}</h3>
            {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
};

export default function App() {
  const [viewMode, setViewMode] = useState('landing');
  const [authTab, setAuthTab] = useState('login');
  const [activeTab, setActiveTab] = useState('overview');
  const [userRole, setUserRole] = useState('NGO Lead');
  const [selectedOrg, setSelectedOrg] = useState(INITIAL_NGOS[0].name);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [ngos, setNgos] = useState(INITIAL_NGOS);
  const [collaborations, setCollaborations] = useState(INITIAL_COLLABORATIONS);
  const [campaigns, setCampaigns] = useState(INITIAL_CAMPAIGNS);
  const [requests, setRequests] = useState<WorkspaceRecord[]>([]);
  const [volunteers, setVolunteers] = useState(INITIAL_VOLUNTEERS);
  const [resources, setResources] = useState(INITIAL_RESOURCES);
  const [emergencies, setEmergencies] = useState(INITIAL_EMERGENCIES);
  const [emergencyActiveMode, setEmergencyActiveMode] = useState(true);
  const [coalitions, setCoalitions] = useState(INITIAL_COALITIONS);
  const [tasks, setTasks] = useState(INITIAL_TASKS);
  const [distributions, setDistributions] = useState(INITIAL_DISTRIBUTIONS);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [settings, setSettings] = useState<WorkspaceRecord[]>([]);
  const [backendStatus, setBackendStatus] = useState<'checking' | 'connected' | 'offline'>('checking');

  const [globalSearch, setGlobalSearch] = useState('');
  const [toast, setToast] = useState<{ message: string; type: string } | null>(null);
  const [campaignView, setCampaignView] = useState('grid');
  const [taskView, setTaskView] = useState('kanban');
  const [requestRecipient, setRequestRecipient] = useState('');

  useEffect(() => {
    Promise.all([
      fetchFromApi<{ status: string }>('/health'),
      fetchFromApi<Array<Partial<typeof INITIAL_NGOS[number]> & { id: string }>>('/ngos'),
      fetchFromApi<Array<Partial<typeof INITIAL_COLLABORATIONS[number]> & { id: string }>>('/collaborations'),
      fetchFromApi<WorkspaceRecord[]>('/requests'),
      fetchFromApi<Array<Partial<typeof INITIAL_CAMPAIGNS[number]> & { id: string }>>('/campaigns'),
      fetchFromApi<Array<Partial<typeof INITIAL_VOLUNTEERS[number]> & { id: string }>>('/volunteers'),
      fetchFromApi<Array<Partial<typeof INITIAL_RESOURCES[number]> & { id: string }>>('/resources'),
      fetchFromApi<Array<Partial<typeof INITIAL_EMERGENCIES[number]> & { id: string }>>('/emergencies'),
      fetchFromApi<Array<Partial<typeof INITIAL_COALITIONS[number]> & { id: string }>>('/coalitions'),
      fetchFromApi<Array<Partial<typeof INITIAL_TASKS[number]> & { id: string }>>('/tasks'),
      fetchFromApi<Array<Partial<typeof INITIAL_DISTRIBUTIONS[number]> & { id: string }>>('/distributions'),
      fetchFromApi<WorkspaceRecord[]>('/notifications'),
      fetchFromApi<WorkspaceRecord[]>('/settings')
    ])
      .then(([, apiNgos, apiCollaborations, apiRequests, apiCampaigns, apiVolunteers, apiResources, apiEmergencies, apiCoalitions, apiTasks, apiDistributions, apiNotifications, apiSettings]) => {
        setNgos(mergeSeededRecords(apiNgos, INITIAL_NGOS));
        setCollaborations(mergeSeededRecords(apiCollaborations, INITIAL_COLLABORATIONS));
        setRequests(apiRequests);
        setCampaigns(mergeSeededRecords(apiCampaigns, INITIAL_CAMPAIGNS));
        setVolunteers(mergeSeededRecords(apiVolunteers, INITIAL_VOLUNTEERS));
        setResources(mergeSeededRecords(apiResources, INITIAL_RESOURCES));
        setEmergencies(mergeSeededRecords(apiEmergencies, INITIAL_EMERGENCIES));
        setCoalitions(mergeSeededRecords(apiCoalitions, INITIAL_COALITIONS));
        setTasks(mergeSeededRecords(apiTasks, INITIAL_TASKS));
        setDistributions(mergeSeededRecords(apiDistributions, INITIAL_DISTRIBUTIONS));
        setNotifications(apiNotifications.map(notification => ({
          ...notification,
          desc: notification.message || notification.desc || '',
          time: notification.time || notification.createdAt || ''
        })) as typeof INITIAL_NOTIFICATIONS);
        setSettings(apiSettings);
        setBackendStatus('connected');
      })
      .catch(() => setBackendStatus('offline'));
  }, []);

  const showToast = (message: string, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3200);
  };

  const enterDashboard = (role = 'NGO Lead') => {
    setUserRole(role);
    setViewMode('app');
    setActiveTab(role === 'Admin' ? 'admin' : 'overview');
    showToast(`Signed in as ${role} (${selectedOrg})`);
  };

  const filteredNgos = useMemo(() => {
    return ngos.filter(n => n.name.toLowerCase().includes(globalSearch.toLowerCase()));
  }, [ngos, globalSearch]);

  const handleEntrySubmit = async (collection: string, values: Record<string, unknown>) => {
    const saved = await postToApi<WorkspaceRecord>(`/${collection}`, values);
    switch (collection) {
      case 'requests': setRequests(prev => [saved, ...prev]); break;
      case 'campaigns': setCampaigns(prev => [saved as typeof INITIAL_CAMPAIGNS[number], ...prev]); break;
      case 'volunteers': setVolunteers(prev => [saved as typeof INITIAL_VOLUNTEERS[number], ...prev]); break;
      case 'resources': setResources(prev => [saved as typeof INITIAL_RESOURCES[number], ...prev]); break;
      case 'emergencies': setEmergencies(prev => [saved as typeof INITIAL_EMERGENCIES[number], ...prev]); break;
      case 'coalitions': setCoalitions(prev => [saved as typeof INITIAL_COALITIONS[number], ...prev]); break;
      case 'tasks': setTasks(prev => [saved as typeof INITIAL_TASKS[number], ...prev]); break;
      case 'distributions': setDistributions(prev => [saved as typeof INITIAL_DISTRIBUTIONS[number], ...prev]); break;
      case 'notifications': setNotifications(prev => [{ ...saved, desc: saved.message || '', time: saved.createdAt || '' }, ...prev] as typeof INITIAL_NOTIFICATIONS); break;
      case 'settings': setSettings(prev => [saved, ...prev]); break;
      default: break;
    }
    if (collection !== 'notifications' && collection !== 'settings') {
      fetchFromApi<WorkspaceRecord[]>('/notifications').then(records => {
        setNotifications(records.map(notification => ({
          ...notification,
          desc: notification.message || notification.desc || '',
          time: notification.time || notification.createdAt || ''
        })) as typeof INITIAL_NOTIFICATIONS);
      }).catch(() => undefined);
    }
    showToast('Saved to the workspace database.');
  };

  const handleAdvanceCoalition = async (id: string) => {
    const coalition = coalitions.find(item => item.id === id);
    if (!coalition || coalition.stageIndex >= COALITION_STAGES.length - 1) return;
    const stageIndex = coalition.stageIndex + 1;
    try {
      await patchToApi(`/coalitions/${id}`, { stageIndex });
      setCoalitions(prev => prev.map(item => item.id === id ? { ...item, stageIndex } : item));
      showToast(`Coalition advanced to "${COALITION_STAGES[stageIndex]}"`);
    } catch {
      showToast('Could not update coalition. Check the backend connection.', 'error');
    }
  };

  const handleMoveTask = async (id: string, nextStatus: string) => {
    try {
      await patchToApi(`/tasks/${id}`, { status: nextStatus });
      setTasks(prev => prev.map(t => t.id === id ? { ...t, status: nextStatus } : t));
      showToast(`Task moved to ${nextStatus}`);
    } catch {
      showToast('Could not update task. Check the backend connection.', 'error');
    }
  };

  if (viewMode === 'landing') {
    return (
      <div className="min-h-screen bg-white text-[#14213D]">
        <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-[#16A34A] text-white flex items-center justify-center font-bold">
                <HeartHandshake className="w-5 h-5" />
              </div>
              <span className="font-bold text-lg tracking-tight text-[#14213D]">ImpactLink</span>
            </div>
            <div className="flex items-center gap-3">
              <span className={`hidden sm:inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full border ${backendStatus === 'connected' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-slate-100 text-slate-600 border-slate-200'}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${backendStatus === 'connected' ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                API: {backendStatus === 'connected' ? 'Connected' : 'Local Mock Mode'}
              </span>
              <button onClick={() => { setAuthTab('login'); setViewMode('auth'); }} className="text-sm font-medium text-slate-700 px-3 py-2">Login</button>
              <button onClick={() => enterDashboard('NGO Lead')} className="text-sm font-medium bg-[#16A34A] hover:bg-[#15803D] text-white px-4 py-2 rounded-lg flex items-center gap-1.5">
                Get Started <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </header>

        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-20">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium mb-6">
                Connecting People, Organizations & Resources
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#14213D] leading-[1.1]">
                Together, We Can Create a <span className="text-[#16A34A]">Greater Impact.</span>
              </h1>
              <p className="mt-6 text-lg text-slate-600 max-w-2xl leading-relaxed">
                Connect organizations, share resources, empower volunteers, and coordinate meaningful community initiatives through one unified NGO collaboration and emergency response platform.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <button onClick={() => { setViewMode('app'); setActiveTab('collaborations'); }} className="px-6 py-3 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white font-medium text-sm flex items-center gap-2">
                  Explore Organizations <ArrowRight className="w-4 h-4" />
                </button>
                <button onClick={() => enterDashboard('Admin')} className="px-6 py-3 rounded-lg bg-white border border-slate-300 text-[#14213D] font-medium text-sm">
                  Admin Demo
                </button>
              </div>
            </div>
            <div className="lg:col-span-5">
              <div className="bg-[#F8FAFC] rounded-2xl border border-slate-200 p-5">
                <div className="flex items-center justify-between pb-4 border-b border-slate-200">
                  <div className="flex items-center gap-2"><Radio className="w-4 h-4 text-red-500" /><span className="text-xs font-semibold uppercase">Live Emergency Coalition</span></div>
                  <StatusBadge status="Active" />
                </div>
                <div className="mt-4 bg-white rounded-xl border border-slate-200 p-4">
                  <p className="text-sm font-semibold">Sylhet Monsoon Flash Flood Response</p>
                  <p className="text-xs text-slate-500 mt-1">3 Verified NGOs · 42 Active Field Volunteers</p>
                  <div className="mt-4 w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-[#16A34A]" style={{ width: '78%' }} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    );
  }

  if (viewMode === 'auth') {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center p-4">
        <button onClick={() => setViewMode('landing')} className="mb-6 text-sm text-slate-600">← Back to Home</button>
        <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-[#16A34A] text-white flex items-center justify-center"><HeartHandshake className="w-5 h-5" /></div>
            <h1 className="font-bold text-lg">ImpactLink Login</h1>
          </div>
          <input type="email" defaultValue="lead@hopebridge.org.bd" className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
          <input type="password" defaultValue="password123" className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
          <button onClick={() => enterDashboard('NGO Lead')} className="w-full py-2.5 bg-[#16A34A] text-white font-medium text-sm rounded-lg">Sign In as NGO Lead</button>
          <button onClick={() => enterDashboard('Admin')} className="w-full py-2.5 border border-slate-200 text-sm font-medium rounded-lg">Sign In as Admin</button>
        </div>
      </div>
    );
  }

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'collaborations', label: 'Collaboration Center', icon: HeartHandshake },
    { id: 'requests', label: 'Requests', icon: Mail, child: true },
    { id: 'campaigns', label: 'Campaigns', icon: Layers },
    { id: 'campaign-management', label: 'Campaign Management', icon: Plus, child: true },
    { id: 'volunteers', label: 'Volunteers', icon: Users },
    { id: 'volunteer-add', label: 'Add Volunteer', icon: Plus, child: true },
    { id: 'resources', label: 'Resources', icon: Package },
    { id: 'resource-entry', label: 'Add Resource', icon: Plus, child: true },
    { id: 'emergency', label: 'Emergency Center', icon: AlertTriangle },
    { id: 'emergency-report', label: 'Report Emergency', icon: Plus, child: true },
    { id: 'coalitions', label: 'Coalitions', icon: ShieldCheck },
    { id: 'coalition-create', label: 'Create Coalition', icon: Plus, child: true },
    { id: 'tasks', label: 'Task Kanban', icon: ClipboardList },
    { id: 'task-create', label: 'Add Task', icon: Plus, child: true },
    { id: 'distribution', label: 'Distributions', icon: Truck },
    { id: 'distribution-create', label: 'New Distribution', icon: Plus, child: true },
    { id: 'notifications', label: 'All Notifications', icon: Bell },
    { id: 'admin', label: 'Admin Verification', icon: ShieldAlert },
    { id: 'settings', label: 'Settings', icon: Settings }
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex">
      <aside className={`${mobileMenuOpen ? 'fixed inset-y-0 left-0 z-50 flex w-64 shadow-xl' : 'hidden lg:flex'} flex-col bg-white border-r border-slate-200 ${sidebarOpen ? 'lg:w-64' : 'lg:w-20'}`}>
        <div className="h-16 px-4 flex items-center justify-between border-b border-slate-200">
          <div className="flex items-center gap-2"><div className="w-8 h-8 rounded-lg bg-[#16A34A] text-white flex items-center justify-center"><HeartHandshake className="w-4 h-4" /></div>{sidebarOpen && <span className="font-bold">ImpactLink</span>}</div>
          <button onClick={() => setSidebarOpen(!sidebarOpen)}><ChevronRight className={`w-4 h-4 ${sidebarOpen ? 'rotate-180' : ''}`} /></button>
        </div>
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItems.map(item => (
            <button key={item.id} onClick={() => { setActiveTab(item.id); setMobileMenuOpen(false); }} className={`w-full flex items-center gap-3 rounded-lg py-2 text-sm font-medium ${item.child ? 'pl-7 pr-3' : 'px-3'} ${activeTab === item.id ? 'bg-emerald-50 text-[#16A34A]' : 'text-slate-600 hover:bg-slate-100'}`}>
              <item.icon className={`h-4 w-4 shrink-0 ${item.child ? 'h-3.5 w-3.5' : ''}`} />
              {sidebarOpen && <span className="truncate">{item.label}</span>}
            </button>
          ))}
        </nav>
        <div className="p-3 border-t border-slate-200">
          <button onClick={() => { setViewMode('landing'); setMobileMenuOpen(false); }} className="w-full flex items-center gap-3 px-3 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg"><Globe className="w-4 h-4" />{sidebarOpen && <span>Public Site</span>}</button>
        </div>
      </aside>
      {mobileMenuOpen && <button aria-label="Close navigation" onClick={() => setMobileMenuOpen(false)} className="fixed inset-0 z-40 bg-slate-950/30 lg:hidden" />}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button aria-label={mobileMenuOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={mobileMenuOpen} onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="lg:hidden"><Menu className="w-5 h-5" /></button>
            <div className="relative w-64 hidden sm:block">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input value={globalSearch} onChange={e => setGlobalSearch(e.target.value)} placeholder="Search..." className="w-full pl-9 pr-3 py-1.5 text-sm bg-slate-50 border border-slate-200 rounded-lg" />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <select value={selectedOrg} onChange={e => setSelectedOrg(e.target.value)} className="text-xs bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5">
              {ngos.slice(0, 3).map(o => <option key={o.id}>{o.name}</option>)}
            </select>
            <span className="text-xs font-medium px-3 py-1 rounded-full bg-slate-100">{userRole}</span>
          </div>
        </header>

        <main className="p-6 max-w-7xl w-full mx-auto space-y-6">
          {activeTab === 'overview' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <StatCard title="Total Campaigns" value={campaigns.length} change="+2 this month" icon={Layers} />
                <StatCard title="Active Collaborations" value={collaborations.length} change="+1 partner" icon={HeartHandshake} />
                <StatCard title="Total Volunteers" value={volunteers.length + 178} change="+14.2%" icon={Users} />
              </div>
              <div className="bg-white rounded-xl border border-slate-200 p-5">
                <h2 className="font-semibold mb-4">Campaign Performance & Beneficiary Reach</h2>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={PERFORMANCE_DATA}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip />
                      <Area type="monotone" dataKey="beneficiaries" stroke="#16A34A" fill="#16A34A" fillOpacity={0.12} strokeWidth={2} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </>
          )}

          {activeTab === 'collaborations' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div><h1 className="text-xl font-bold">Organization Directory</h1><p className="mt-1 text-sm text-slate-500">Connect with verified NGOs and track collaboration requests.</p></div>
                <button onClick={() => setActiveTab('requests')} className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium">View Requests ({requests.length})</button>
              </div>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredNgos.map(org => (
                  <div key={org.id} className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col">
                    <div className="flex justify-between"><div className="w-10 h-10 rounded-lg bg-[#14213D] text-white font-bold flex items-center justify-center">{org.initials}</div><StatusBadge status={org.status} /></div>
                    <h3 className="font-semibold mt-3">{org.name}</h3>
                    <p className="text-xs text-slate-500">{org.district}</p>
                    <p className="text-xs text-slate-600 mt-2 flex-1">{org.description}</p>
                    <button onClick={() => { setRequestRecipient(org.name); setActiveTab('requests'); }} className="mt-4 w-full py-2 text-xs font-medium bg-[#16A34A] text-white rounded-lg">Send Request</button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'requests' && (
            <EntryPage title="Collaboration Request" description="Send a structured partnership request to another organization." listTitle="Submitted Requests" emptyText="No requests submitted yet." records={requests} onSubmit={values => handleEntrySubmit('requests', { ...values, senderOrg: selectedOrg })} fields={[
              { name: 'recipientOrg', label: 'Recipient organization', type: 'select', options: ngos.map(org => org.name), defaultValue: requestRecipient },
              { name: 'requestType', label: 'Request type', type: 'select', required: false, options: ['Partnership', 'Resource sharing', 'Volunteer support', 'Field coordination'] },
              { name: 'message', label: 'Request details', type: 'textarea', placeholder: 'Describe the support or collaboration needed.' }
            ]} />
          )}

          {activeTab === 'campaigns' && (
            <div className="space-y-4">
              <div className="flex justify-between">
                <div><h1 className="text-xl font-bold">Campaigns</h1><p className="mt-1 text-sm text-slate-500">Browse active initiatives and their locations.</p></div>
                <button onClick={() => setActiveTab('campaign-management')} className="px-4 py-2 bg-[#16A34A] text-white text-xs font-medium rounded-lg flex items-center gap-1"><Plus className="w-4 h-4" /> Campaign Management</button>
              </div>
              <div className="grid md:grid-cols-3 gap-5">
                {campaigns.map(c => (
                  <div key={c.id} className="bg-white rounded-xl border border-slate-200 p-5">
                    <div className="flex justify-between mb-2"><span className="text-xs text-[#16A34A] font-medium">{c.category}</span><StatusBadge status={c.status} /></div>
                    <h3 className="font-semibold">{c.title}</h3>
                    <p className="text-xs text-slate-500 mt-1">{c.location}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'campaign-management' && (
            <EntryPage title="Campaign Management" description="Create an initiative and save its scope and target in the workspace database." listTitle="Campaign Register" emptyText="No campaigns found." records={campaigns} onSubmit={values => handleEntrySubmit('campaigns', { ...values, leadOrg: selectedOrg, status: 'Active', reached: 0 })} fields={[
              { name: 'title', label: 'Campaign title' },
              { name: 'category', label: 'Category', type: 'select', options: ['Clean Water', 'Food Security', 'Healthcare', 'Shelter', 'Education', 'Climate Action'] },
              { name: 'location', label: 'Location' },
              { name: 'targetBeneficiaries', label: 'Target beneficiaries', type: 'number', required: false },
              { name: 'endDate', label: 'Target end date', type: 'date', required: false },
              { name: 'description', label: 'Campaign details', type: 'textarea', required: false }
            ]} />
          )}

          {activeTab === 'coalitions' && coalitions.map(coal => (
            <div key={coal.id} className="bg-white rounded-xl border border-slate-200 p-6 space-y-5">
              <div className="flex justify-between items-start">
                <div><h2 className="text-xl font-bold">{coal.name}</h2><p className="text-sm text-slate-600">{coal.objectives}</p></div>
                {coal.stageIndex < COALITION_STAGES.length - 1 && (
                  <button onClick={() => handleAdvanceCoalition(coal.id)} className="px-4 py-2 bg-[#14213D] text-white text-xs rounded-lg">Advance Stage →</button>
                )}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                {COALITION_STAGES.map((stage, idx) => (
                  <div key={stage} className={`p-2.5 rounded-lg border text-center text-[11px] ${idx <= coal.stageIndex ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-slate-50 border-slate-200 text-slate-400'}`}>{stage}</div>
                ))}
              </div>
            </div>
          ))}

          {activeTab === 'coalition-create' && (
            <EntryPage title="Create Coalition" description="Set up a coordination group for an incident or joint operation." listTitle="Coalition Register" emptyText="No coalitions created." records={coalitions} onSubmit={values => handleEntrySubmit('coalitions', { ...values, leadOrg: selectedOrg, members: [] })} fields={[
              { name: 'name', label: 'Coalition name' },
              { name: 'incidentName', label: 'Related incident', required: false },
              { name: 'objectives', label: 'Objectives', type: 'textarea' }
            ]} />
          )}

          {activeTab === 'tasks' && (
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {['Pending', 'Accepted', 'In Progress', 'Completed', 'Verified'].map((col, idx, arr) => (
                <div key={col} className="bg-slate-100 rounded-xl p-3 space-y-3">
                  <div className="text-xs font-semibold px-1">{col}</div>
                  {tasks.filter(t => t.status === col).map(task => (
                    <div key={task.id} className="bg-white rounded-lg border border-slate-200 p-3">
                      <StatusBadge status={task.priority} />
                      <p className="text-xs font-semibold mt-2">{task.title}</p>
                      {idx < arr.length - 1 && (
                        <button onClick={() => handleMoveTask(task.id, arr[idx + 1])} className="mt-2 w-full py-1 text-[11px] bg-slate-50 border rounded">Move →</button>
                      )}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          )}

          {activeTab === 'task-create' && (
            <EntryPage title="Add Task" description="Assign an operational task and keep its progress on the team board." listTitle="Task Register" emptyText="No tasks assigned." records={tasks} onSubmit={values => handleEntrySubmit('tasks', values)} fields={[
              { name: 'title', label: 'Task title' },
              { name: 'priority', label: 'Priority', type: 'select', required: false, options: ['Critical', 'High', 'Medium', 'Low'] },
              { name: 'deadline', label: 'Due date', type: 'date', required: false },
              { name: 'ngo', label: 'Responsible organization', type: 'select', required: false, options: ngos.map(org => org.name) },
              { name: 'volunteer', label: 'Assigned volunteer', type: 'select', required: false, options: volunteers.map(volunteer => volunteer.name) }
            ]} />
          )}

          {activeTab === 'distribution' && (
            <div className="bg-white rounded-xl border border-slate-200 p-5">
              <h3 className="font-semibold mb-4">NGO-wise Allocation vs Distribution</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={CONTRIBUTION_CHART_DATA}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="org" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="allocated" fill="#14213D" />
                    <Bar dataKey="distributed" fill="#16A34A" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {activeTab === 'distribution-create' && (
            <EntryPage title="New Distribution" description="Record delivered supplies and beneficiary counts for the audit trail." listTitle="Distribution Log" emptyText="No distributions logged." records={distributions} onSubmit={values => handleEntrySubmit('distributions', values)} fields={[
              { name: 'date', label: 'Distribution date', type: 'date' },
              { name: 'location', label: 'Location' },
              { name: 'ngo', label: 'Organization', type: 'select', options: ngos.map(org => org.name) },
              { name: 'item', label: 'Distributed item' },
              { name: 'quantity', label: 'Quantity', type: 'number' },
              { name: 'beneficiaries', label: 'Beneficiaries reached', type: 'number', required: false }
            ]} />
          )}

          {activeTab === 'emergency' && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                <button onClick={() => setEmergencyActiveMode(!emergencyActiveMode)} className="px-4 py-2 text-xs border rounded-lg bg-white">Toggle Mode ({emergencyActiveMode ? 'Active' : 'Standby'})</button>
                <button onClick={() => setActiveTab('emergency-report')} className="px-4 py-2 text-xs rounded-lg bg-[#16A34A] text-white">Report Emergency</button>
              </div>
              {!emergencyActiveMode ? (
                <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
                  <h2 className="text-lg font-semibold">No Active Emergency — Continue your community initiatives.</h2>
                </div>
              ) : (
                emergencies.map(emg => (
                  <div key={emg.id} className="bg-white rounded-xl border border-slate-200 p-6">
                    <div className="flex justify-between"><h3 className="text-lg font-bold">{emg.name}</h3><StatusBadge status={emg.severity} /></div>
                    <p className="text-sm text-slate-600 mt-2">{emg.description}</p>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'emergency-report' && (
            <EntryPage title="Report Emergency" description="Log an incident so response teams can coordinate support." listTitle="Incident Register" emptyText="No incidents recorded." records={emergencies} onSubmit={values => handleEntrySubmit('emergencies', values)} fields={[
              { name: 'name', label: 'Incident name' },
              { name: 'type', label: 'Incident type', type: 'select', options: ['Flood', 'Cyclone', 'Fire', 'Health Emergency', 'Other'] },
              { name: 'district', label: 'District' },
              { name: 'severity', label: 'Severity', type: 'select', required: false, options: ['Critical', 'High', 'Medium', 'Low'] },
              { name: 'description', label: 'Situation and assistance needed', type: 'textarea', required: false }
            ]} />
          )}

          {activeTab === 'volunteers' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between"><div><h1 className="text-xl font-bold">Volunteer Network</h1><p className="mt-1 text-sm text-slate-500">Review volunteer skills, availability, and district.</p></div><button onClick={() => setActiveTab('volunteer-add')} className="rounded-lg bg-[#16A34A] px-4 py-2 text-sm font-medium text-white">Add Volunteer</button></div>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {volunteers.map(v => (
                  <div key={v.id} className="bg-white rounded-xl border border-slate-200 p-5">
                    <div className="flex justify-between"><h3 className="font-semibold">{v.name}</h3><StatusBadge status={v.availability} /></div>
                    <p className="text-xs text-slate-500 mt-1">{v.district} · {v.experience}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'volunteer-add' && (
            <EntryPage title="Add Volunteer" description="Register a volunteer and their skills for response coordination." listTitle="Volunteer Register" emptyText="No volunteers registered." records={volunteers} onSubmit={values => handleEntrySubmit('volunteers', values)} fields={[
              { name: 'name', label: 'Full name' },
              { name: 'contact', label: 'Email or phone' },
              { name: 'district', label: 'District' },
              { name: 'skills', label: 'Skills', required: false, placeholder: 'Medical aid, logistics, translation' },
              { name: 'experience', label: 'Relevant experience', required: false },
              { name: 'availability', label: 'Availability', type: 'select', required: false, options: ['Available', 'On Mission', 'Unavailable'] }
            ]} />
          )}

          {activeTab === 'resources' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between"><div><h1 className="text-xl font-bold">Resource Inventory</h1><p className="mt-1 text-sm text-slate-500">Track available stock and allocations by organization.</p></div><button onClick={() => setActiveTab('resource-entry')} className="rounded-lg bg-[#16A34A] px-4 py-2 text-sm font-medium text-white">Add Resource</button></div>
              <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
                <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-xs uppercase border-b"><tr><th className="px-4 py-3">Item</th><th className="px-4 py-3">Category</th><th className="px-4 py-3">Qty</th><th className="px-4 py-3">Status</th></tr></thead>
                <tbody className="divide-y">
                  {resources.map(r => (
                    <tr key={r.id}><td className="px-4 py-3 font-medium">{r.name}</td><td className="px-4 py-3">{r.category}</td><td className="px-4 py-3">{r.quantity} {r.unit}</td><td className="px-4 py-3"><StatusBadge status={r.status} /></td></tr>
                  ))}
                </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'resource-entry' && (
            <EntryPage title="Add Resource" description="Record supplies and current stock so teams can coordinate allocation." listTitle="Resource Inventory" emptyText="No resources recorded." records={resources} onSubmit={values => handleEntrySubmit('resources', { ...values, org: selectedOrg })} fields={[
              { name: 'name', label: 'Resource name' },
              { name: 'category', label: 'Category', type: 'select', options: ['Food', 'Drinking Water', 'Medicine', 'Shelter Materials', 'Transport', 'Other'] },
              { name: 'quantity', label: 'Available quantity', type: 'number' },
              { name: 'unit', label: 'Unit', placeholder: 'packs, kits, bottles' }
            ]} />
          )}

          {activeTab === 'notifications' && (
            <div className="space-y-4">
              <div><h1 className="text-xl font-bold">All Notifications</h1><p className="mt-1 text-sm text-slate-500">Submission confirmations and workspace activity are stored here.</p></div>
              <div className="bg-white rounded-xl border border-slate-200 divide-y">
                {notifications.map(n => (
                  <div key={n.id} className="p-4"><div className="flex justify-between gap-3"><p className="text-sm font-semibold">{n.title}</p><span className="shrink-0 text-xs text-slate-400">{n.time}</span></div><p className="mt-1 text-xs text-slate-600">{n.desc}</p></div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'admin' && (
            <div className="bg-white rounded-xl border border-slate-200 p-5">
              <h2 className="font-semibold mb-3">Admin Verification Queue</h2>
              {ngos.filter(n => n.status === 'Pending').map(org => (
                <div key={org.id} className="flex items-center justify-between py-2 border-b last:border-0">
                  <span className="text-sm font-medium">{org.name}</span>
                  <button onClick={async () => {
                    try {
                      await patchToApi(`/ngos/${org.id}/verify`);
                      setNgos(prev => prev.map(x => x.id === org.id ? { ...x, status: 'Verified', verified: true } : x));
                      showToast(`${org.name} verified`);
                    } catch {
                      showToast('Could not verify NGO. Check the backend connection.', 'error');
                    }
                  }} className="px-3 py-1 bg-[#16A34A] text-white text-xs rounded">Verify</button>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'settings' && (
            <EntryPage title="Workspace Settings" description={`Settings for ${selectedOrg}. Changes are saved to the workspace database.`} listTitle="Saved Settings" emptyText="No workspace settings saved." records={settings} onSubmit={values => handleEntrySubmit('settings', values)} fields={[
              { name: 'org', label: 'Organization', defaultValue: selectedOrg },
              { name: 'primaryContact', label: 'Primary contact', required: false },
              { name: 'contactEmail', label: 'Contact email', type: 'email', required: false },
              { name: 'operatingDistricts', label: 'Operating districts', type: 'textarea', required: false }
            ]} />
          )}
        </main>
      </div>

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-[#14213D] text-white px-4 py-3 rounded-xl text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
