import {
    BriefcaseBusiness,
    Landmark,
    Wallet,
    Users,
    ChartPie,
} from 'lucide-react'

// Figma "Configure your Salary Partitions" steps. "Link Account" is shown as
// designed but marked soon: linking personal bank accounts is out of scope
// for v1 (PRD 6.2) and the API has no endpoint for it.
export const setupStages = [
    { key: 'salaryDateSet', title: 'Income', description: 'Salary Info', icon: BriefcaseBusiness },
    { key: 'linkAccount', title: 'Link Account', description: 'Payroll Source', icon: Landmark, soon: true },
    { key: 'hasWallet', title: 'Wallets', description: 'Savings Pocket', icon: Wallet },
    { key: 'hasBeneficiary', title: 'Recipients', description: 'Beneficiary', icon: Users },
    { key: 'hasSplitRule', title: 'Rules', description: 'Split Strategy', icon: ChartPie },
]
