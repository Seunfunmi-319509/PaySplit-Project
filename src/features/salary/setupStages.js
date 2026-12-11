import {
    BriefcaseBusiness,
    Wallet,
    Users,
    ChartPie,
} from 'lucide-react'

// Figma "Configure your Salary Partitions" steps. The Figma "Link Account"
// step is omitted: linking personal bank accounts is out of scope for v1 (PRD 6.2).
export const setupStages = [
    { key: 'salaryDateSet', title: 'Income', description: 'Salary Info', icon: BriefcaseBusiness },
    { key: 'hasWallet', title: 'Wallets', description: 'Savings Pocket', icon: Wallet },
    { key: 'hasBeneficiary', title: 'Recipients', description: 'Beneficiary', icon: Users },
    { key: 'hasSplitRule', title: 'Rules', description: 'Split Strategy', icon: ChartPie },
]
