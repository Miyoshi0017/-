/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Upload, 
  FileText, 
  ShieldCheck, 
  AlertTriangle, 
  Info, 
  CheckCircle2, 
  ChevronRight, 
  Download, 
  RefreshCw, 
  Search, 
  Eye, 
  FileEdit, 
  ArrowLeftRight,
  X,
  Check,
  ArrowRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from './lib/utils';
import { MOCK_REVIEW_DATA } from './mockData';
import { ReviewData, RiskCardData } from './types';

// --- Components ---

const Button = ({ 
  children, 
  className, 
  variant = 'primary', 
  size = 'md', 
  ...props 
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { 
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'success';
  size?: 'sm' | 'md' | 'lg';
}) => {
  const variants = {
    primary: 'bg-blue-600 text-white hover:bg-blue-700 shadow-sm',
    secondary: 'bg-slate-100 text-slate-900 hover:bg-slate-200',
    outline: 'border border-slate-200 bg-transparent hover:bg-slate-50 text-slate-600',
    ghost: 'hover:bg-slate-100 text-slate-600',
    danger: 'bg-red-50 text-red-600 hover:bg-red-100 border border-red-100',
    success: 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100 border border-emerald-100',
  };
  
  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-base',
  };

  return (
    <button 
      className={cn(
        'inline-flex items-center justify-center rounded-lg font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
};

const Card: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => (
  <div className={cn('bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden', className)}>
    {children}
  </div>
);

const Badge = ({ 
  children, 
  variant = 'default' 
}: { 
  children: React.ReactNode; 
  variant?: 'default' | 'high' | 'medium' | 'low' | 'info' | 'success' 
}) => {
  const variants = {
    default: 'bg-slate-100 text-slate-600',
    high: 'bg-red-100 text-red-700',
    medium: 'bg-amber-100 text-amber-700',
    low: 'bg-blue-100 text-blue-700',
    info: 'bg-sky-100 text-sky-700',
    success: 'bg-emerald-100 text-emerald-700',
  };

  return (
    <span className={cn('px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider', variants[variant])}>
      {children}
    </span>
  );
};

import { SAMPLE_CONTRACT_TEXT, SAMPLE_REVIEW_RESULTS } from './sampleContract';

// --- Main App ---

export default function App() {
  const [view, setView] = useState<'setup' | 'result'>('setup');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [acceptedRevisions, setAcceptedRevisions] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useState<'review' | 'summary' | 'entity'>('review');
  const [viewMode, setViewMode] = useState<'original' | 'revised' | 'compare'>('original');
  const [highlightedRiskId, setHighlightedRiskId] = useState<string | null>(null);
  const [showDownloadModal, setShowDownloadModal] = useState(false);
  const [currentReviewData, setCurrentReviewData] = useState<ReviewData>(MOCK_REVIEW_DATA);
  
  const docRef = useRef<HTMLDivElement>(null);

  const handleStartReview = (useSample = false) => {
    setIsAnalyzing(true);
    
    // If using sample, update the data
    if (useSample) {
      setCurrentReviewData({
        ...MOCK_REVIEW_DATA,
        ...SAMPLE_REVIEW_RESULTS,
        full_text: SAMPLE_CONTRACT_TEXT
      });
    } else {
      setCurrentReviewData(MOCK_REVIEW_DATA);
    }

    // Simulate analysis delay
    setTimeout(() => {
      setIsAnalyzing(false);
      setView('result');
    }, 2000);
  };

  const toggleRevision = (riskId: string) => {
    setAcceptedRevisions(prev => ({
      ...prev,
      [riskId]: !prev[riskId]
    }));
  };

  const scrollToClause = (riskId: string) => {
    setHighlightedRiskId(riskId);
    const element = document.getElementById(`clause-${riskId}`);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  // --- Setup Page ---
  if (view === 'setup') {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 font-sans">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-2xl"
        >
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 rounded-2xl mb-4 shadow-lg shadow-blue-200">
              <ShieldCheck className="text-white w-8 h-8" />
            </div>
            <h1 className="text-3xl font-bold text-slate-900 mb-2">智能合同审查助手</h1>
            <p className="text-slate-500">上传您的合同，AI 将为您提供专业的风险识别与修订建议</p>
          </div>

          <Card className="p-8">
            <div className="space-y-6">
              {/* Upload Area */}
              <div className="border-2 border-dashed border-slate-200 rounded-xl p-10 text-center hover:border-blue-400 hover:bg-blue-50/50 transition-all cursor-pointer group">
                <div className="flex flex-col items-center">
                  <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mb-4 group-hover:bg-blue-100 transition-colors">
                    <Upload className="text-slate-400 group-hover:text-blue-600 w-6 h-6" />
                  </div>
                  <p className="text-sm font-medium text-slate-900 mb-1">点击或拖拽上传合同文件</p>
                  <p className="text-xs text-slate-500">支持 PDF, DOCX 格式 (最大 20MB)</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">合同类型</label>
                  <select className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none">
                    <option>买卖合同</option>
                    <option>服务合同</option>
                    <option>劳动合同</option>
                    <option>租赁合同</option>
                    <option>保密协议</option>
                    <option>采购合同</option>
                    <option>其他</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">审查立场</label>
                  <select className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none">
                    <option>买方</option>
                    <option>卖方</option>
                    <option>甲方</option>
                    <option>乙方</option>
                    <option>用人单位</option>
                    <option>员工</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">风险偏好</label>
                <div className="flex gap-2">
                  {['保守', '平衡', '激进'].map((pref) => (
                    <button 
                      key={pref}
                      className={cn(
                        "flex-1 py-2 text-sm rounded-lg border transition-all",
                        pref === '平衡' 
                          ? "bg-blue-50 border-blue-200 text-blue-700 font-medium" 
                          : "bg-white border-slate-200 text-slate-600 hover:border-slate-300"
                      )}
                    >
                      {pref}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">自定义审查规则 (可选)</label>
                <textarea 
                  className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none min-h-[100px]"
                  placeholder="例如：&#10;• 违约金不得超过合同金额的10%&#10;• 不接受自动续约&#10;• 付款节点必须和验收节点挂钩"
                />
              </div>

              <div className="flex flex-col gap-3">
                <Button 
                  className="w-full py-3 text-base" 
                  onClick={() => handleStartReview(false)}
                  disabled={isAnalyzing}
                >
                  {isAnalyzing ? (
                    <>
                      <RefreshCw className="w-5 h-5 mr-2 animate-spin" />
                      正在深度审查中...
                    </>
                  ) : (
                    <>
                      开始审查
                      <ChevronRight className="w-5 h-5 ml-1" />
                    </>
                  )}
                </Button>
                
                <button 
                  onClick={() => handleStartReview(true)}
                  disabled={isAnalyzing}
                  className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center justify-center gap-1.5 py-2 transition-colors"
                >
                  <FileText className="w-4 h-4" />
                  使用示例合同体验 (软件开发服务协议)
                </button>
              </div>
            </div>
          </Card>
        </motion.div>
      </div>
    );
  }

  // --- Result Page ---
  
  // Process the text based on accepted revisions
  const renderContractContent = () => {
    let content = currentReviewData.full_text;
    
    return content.split('\n').map((line, index) => {
      // Check if this line contains a risky clause
      const risk = currentReviewData.risk_cards.find(r => line.includes(r.original_text.substring(0, 10)));
      
      if (risk) {
        const isAccepted = acceptedRevisions[risk.id];
        const isHighlighted = highlightedRiskId === risk.id;
        
        return (
          <div 
            key={index} 
            id={`clause-${risk.id}`}
            className={cn(
              "relative p-2 rounded-lg transition-all duration-500 my-1",
              isHighlighted ? "bg-blue-50 ring-1 ring-blue-200" : "",
              !isAccepted && "bg-red-50/30"
            )}
          >
            {viewMode === 'original' && (
              <p className={cn("text-slate-800 leading-relaxed", !isAccepted && "border-l-4 border-red-400 pl-3")}>
                {line}
              </p>
            )}
            
            {viewMode === 'revised' && (
              <p className={cn("text-slate-800 leading-relaxed", isAccepted ? "text-emerald-700 font-medium border-l-4 border-emerald-400 pl-3" : "opacity-50")}>
                {isAccepted ? line.replace(risk.original_text, risk.revised_text) : line}
              </p>
            )}

            {viewMode === 'compare' && (
              <div className="space-y-2">
                <p className="text-slate-400 line-through text-sm">{line}</p>
                <p className="text-emerald-700 font-medium text-sm bg-emerald-50 p-2 rounded border border-emerald-100">
                  {line.replace(risk.original_text, risk.revised_text)}
                </p>
              </div>
            )}

            {!isAccepted && (
              <div className="absolute -left-3 top-1/2 -translate-y-1/2 w-1.5 h-8 bg-red-400 rounded-full" />
            )}
            {isAccepted && viewMode !== 'original' && (
              <div className="absolute -left-3 top-1/2 -translate-y-1/2 w-1.5 h-8 bg-emerald-400 rounded-full" />
            )}
          </div>
        );
      }
      
      return <p key={index} className="text-slate-700 leading-relaxed mb-4">{line}</p>;
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 p-1.5 rounded-lg">
            <ShieldCheck className="text-white w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">{currentReviewData.contract_meta.title}</h2>
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span>{currentReviewData.contract_meta.contract_type}</span>
              <span>•</span>
              <span>审查立场: {currentReviewData.contract_meta.review_position}</span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" onClick={() => {
            setView('setup');
            setAcceptedRevisions({});
            setHighlightedRiskId(null);
          }}>
            <RefreshCw className="w-4 h-4 mr-2" />
            重新审查
          </Button>
          <Button variant="primary" size="sm" onClick={() => setShowDownloadModal(true)}>
            <Download className="w-4 h-4 mr-2" />
            下载报告
          </Button>
        </div>
      </header>

      <main className="flex-1 flex overflow-hidden">
        {/* Left Panel: Document Viewer */}
        <div className="flex-1 overflow-y-auto p-8 bg-slate-200/50 flex justify-center">
          <div className="w-full max-w-3xl bg-white shadow-xl rounded-sm p-12 min-h-[1000px] relative">
            {/* View Mode Toggle */}
            <div className="absolute top-6 right-6 flex bg-slate-100 p-1 rounded-lg border border-slate-200">
              <button 
                onClick={() => setViewMode('original')}
                className={cn("px-3 py-1.5 text-xs rounded-md transition-all flex items-center gap-1.5", viewMode === 'original' ? "bg-white shadow-sm text-blue-600 font-semibold" : "text-slate-500 hover:text-slate-800")}
              >
                <Eye className="w-3.5 h-3.5" />
                原文视图
              </button>
              <button 
                onClick={() => setViewMode('revised')}
                className={cn("px-3 py-1.5 text-xs rounded-md transition-all flex items-center gap-1.5", viewMode === 'revised' ? "bg-white shadow-sm text-blue-600 font-semibold" : "text-slate-500 hover:text-slate-800")}
              >
                <FileEdit className="w-3.5 h-3.5" />
                修订视图
              </button>
              <button 
                onClick={() => setViewMode('compare')}
                className={cn("px-3 py-1.5 text-xs rounded-md transition-all flex items-center gap-1.5", viewMode === 'compare' ? "bg-white shadow-sm text-blue-600 font-semibold" : "text-slate-500 hover:text-slate-800")}
              >
                <ArrowLeftRight className="w-3.5 h-3.5" />
                对比视图
              </button>
            </div>

            <div ref={docRef} className="mt-12 prose prose-slate max-w-none">
              {renderContractContent()}
            </div>
          </div>
        </div>

        {/* Right Panel: Tabs */}
        <div className="w-[480px] border-l border-slate-200 bg-white flex flex-col">
          <div className="flex border-b border-slate-200">
            {[
              { id: 'review', label: 'AI 审查', icon: ShieldCheck },
              { id: 'summary', label: '合同摘要', icon: FileText },
              { id: 'entity', label: '主体审查', icon: Search },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={cn(
                  "flex-1 py-4 text-sm font-medium flex items-center justify-center gap-2 transition-all border-b-2",
                  activeTab === tab.id 
                    ? "border-blue-600 text-blue-600 bg-blue-50/30" 
                    : "border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-50"
                )}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            <AnimatePresence mode="wait">
              {activeTab === 'review' && (
                <motion.div 
                  key="review"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="space-y-6"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                      重点风险
                      <span className="bg-red-100 text-red-600 px-1.5 py-0.5 rounded text-[10px]">
                        {currentReviewData.risk_cards.filter(r => r.risk_level === '高').length}
                      </span>
                    </h3>
                    <span className="text-xs text-slate-500">共 {currentReviewData.risk_cards.length} 项建议</span>
                  </div>

                  {currentReviewData.risk_cards.map((risk) => (
                    <Card key={risk.id} className={cn(
                      "transition-all duration-300",
                      highlightedRiskId === risk.id ? "ring-2 ring-blue-500 shadow-md" : ""
                    )}>
                      <div className="p-4 space-y-4">
                        <div className="flex items-start justify-between">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <Badge variant={risk.risk_level === '高' ? 'high' : risk.risk_level === '中' ? 'medium' : 'low'}>
                                {risk.risk_level}风险
                              </Badge>
                              <span className="text-[10px] text-slate-400 font-mono">{risk.risk_type}</span>
                            </div>
                            <h4 className="text-sm font-bold text-slate-900">{risk.title}</h4>
                          </div>
                          <div className="text-[10px] text-slate-400 bg-slate-50 px-1.5 py-0.5 rounded border border-slate-100">
                            {risk.location_hint}
                          </div>
                        </div>

                        <div className="bg-slate-50 rounded-lg p-3 space-y-2">
                          <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-500">
                            <FileText className="w-3 h-3" />
                            原文条款：{risk.clause_title}
                          </div>
                          <p className="text-xs text-slate-600 italic line-clamp-2">"{risk.original_text}"</p>
                        </div>

                        <div className="space-y-2">
                          <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-600">
                            <AlertTriangle className="w-3 h-3" />
                            风险原因
                          </div>
                          <p className="text-xs text-slate-600 leading-relaxed">{risk.reason}</p>
                        </div>

                        <div className="space-y-2">
                          <div className="flex items-center gap-1.5 text-[11px] font-bold text-blue-600">
                            <CheckCircle2 className="w-3 h-3" />
                            审查建议
                          </div>
                          <p className="text-xs text-slate-600 leading-relaxed">{risk.suggestion}</p>
                        </div>

                        {acceptedRevisions[risk.id] && (
                          <motion.div 
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            className="bg-emerald-50 border border-emerald-100 rounded-lg p-3 space-y-2"
                          >
                            <div className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-700">
                              <Check className="w-3 h-3" />
                              已接受修订
                            </div>
                            <p className="text-xs text-emerald-800 leading-relaxed font-medium">{risk.revised_text}</p>
                          </motion.div>
                        )}

                        <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="flex-1 text-[11px]"
                            onClick={() => scrollToClause(risk.id)}
                          >
                            <Search className="w-3 h-3 mr-1.5" />
                            定位原文
                          </Button>
                          
                          {acceptedRevisions[risk.id] ? (
                            <Button 
                              variant="outline" 
                              size="sm" 
                              className="flex-1 text-[11px] text-slate-400"
                              onClick={() => toggleRevision(risk.id)}
                            >
                              <RefreshCw className="w-3 h-3 mr-1.5" />
                              撤销修订
                            </Button>
                          ) : (
                            <Button 
                              variant="success" 
                              size="sm" 
                              className="flex-1 text-[11px]"
                              onClick={() => toggleRevision(risk.id)}
                            >
                              <Check className="w-3 h-3 mr-1.5" />
                              接受修订
                            </Button>
                          )}
                          
                          <Button variant="ghost" size="sm" className="p-2">
                            <X className="w-3.5 h-3.5 text-slate-400" />
                          </Button>
                        </div>
                      </div>
                    </Card>
                  ))}
                </motion.div>
              )}

              {activeTab === 'summary' && (
                <motion.div 
                  key="summary"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="space-y-6"
                >
                  <section className="space-y-3">
                    <h3 className="text-sm font-bold text-slate-900 border-l-4 border-blue-600 pl-2">基础信息</h3>
                    <div className="bg-slate-50 rounded-xl p-4 space-y-2">
                      {currentReviewData.summary.basic_info.map((info, i) => (
                        <div key={i} className="flex items-start gap-2 text-xs text-slate-600">
                          <div className="w-1 h-1 rounded-full bg-slate-400 mt-1.5" />
                          {info}
                        </div>
                      ))}
                    </div>
                  </section>

                  <section className="space-y-3">
                    <h3 className="text-sm font-bold text-slate-900 border-l-4 border-blue-600 pl-2">核心交易要点</h3>
                    <div className="bg-slate-50 rounded-xl p-4 space-y-2">
                      {currentReviewData.summary.core_points.map((info, i) => (
                        <div key={i} className="flex items-start gap-2 text-xs text-slate-600">
                          <div className="w-1 h-1 rounded-full bg-blue-400 mt-1.5" />
                          {info}
                        </div>
                      ))}
                    </div>
                  </section>

                  <section className="space-y-3">
                    <h3 className="text-sm font-bold text-slate-900 border-l-4 border-blue-600 pl-2">重要权利义务</h3>
                    <div className="bg-slate-50 rounded-xl p-4 space-y-2">
                      {currentReviewData.summary.key_obligations.map((info, i) => (
                        <div key={i} className="flex items-start gap-2 text-xs text-slate-600">
                          <div className="w-1 h-1 rounded-full bg-emerald-400 mt-1.5" />
                          {info}
                        </div>
                      ))}
                    </div>
                  </section>

                  <section className="space-y-3">
                    <h3 className="text-sm font-bold text-slate-900 border-l-4 border-blue-600 pl-2">重点风险概览</h3>
                    <div className="bg-red-50 rounded-xl p-4 space-y-2 border border-red-100">
                      {currentReviewData.summary.top_risks_overview.map((info, i) => (
                        <div key={i} className="flex items-start gap-2 text-xs text-red-700">
                          <AlertTriangle className="w-3 h-3 mt-0.5 shrink-0" />
                          {info}
                        </div>
                      ))}
                    </div>
                  </section>
                </motion.div>
              )}

              {activeTab === 'entity' && (
                <motion.div 
                  key="entity"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="space-y-4"
                >
                  <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 mb-6">
                    <div className="flex items-center gap-2 mb-2">
                      <Info className="text-blue-600 w-4 h-4" />
                      <h4 className="text-sm font-bold text-blue-900">主体合规性分析</h4>
                    </div>
                    <p className="text-xs text-blue-700 leading-relaxed">
                      系统已自动比对工商登记信息，以下是发现的潜在主体风险点。
                    </p>
                  </div>

                  {currentReviewData.party_review.issues.map((issue, i) => (
                    <Card key={i} className="p-4 border-l-4 border-l-amber-400">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <h4 className="text-sm font-bold text-slate-900">{issue.issue_type}</h4>
                          <Badge variant={issue.risk_level === '高' ? 'high' : issue.risk_level === '中' ? 'medium' : 'low'}>
                            {issue.risk_level}风险
                          </Badge>
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed">{issue.description}</p>
                        <div className="bg-slate-50 p-2 rounded text-[11px] text-slate-500 border border-slate-100">
                          <span className="font-bold text-slate-700 mr-1">建议：</span>
                          {issue.suggestion}
                        </div>
                      </div>
                    </Card>
                  ))}

                  <div className="pt-4">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">核查清单</h4>
                    <div className="space-y-2">
                      {[
                        "主体名称是否一致",
                        "简称是否已定义",
                        "签约主体与履约主体一致性",
                        "授权签署风险",
                        "联系地址完整性"
                      ].map((item, i) => (
                        <div key={i} className="flex items-center justify-between p-3 bg-white border border-slate-100 rounded-lg">
                          <span className="text-xs text-slate-600">{item}</span>
                          <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>

      {/* Download Modal */}
      <AnimatePresence>
        {showDownloadModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
              onClick={() => setShowDownloadModal(false)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                <h3 className="text-lg font-bold text-slate-900">导出审查结果</h3>
                <button onClick={() => setShowDownloadModal(false)} className="text-slate-400 hover:text-slate-600">
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="p-6 space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">文件名</label>
                  <input 
                    type="text" 
                    defaultValue={`${currentReviewData.contract_meta.title}_审查报告_20260405`}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>

                <div className="space-y-3">
                  <label className="text-sm font-semibold text-slate-700">导出类型</label>
                  {[
                    { id: 'commented', title: '批注修订版', desc: '包含原始条款、修订建议及AI批注', icon: FileEdit },
                    { id: 'clean', title: '清洁版', desc: '仅包含接受修订后的最终合同文本', icon: CheckCircle2 },
                    { id: 'report', title: '风险报告', desc: '详细的风险分析与合规性评估报告', icon: ShieldCheck },
                  ].map((type) => (
                    <label key={type.id} className="flex items-start gap-3 p-3 rounded-xl border border-slate-200 hover:border-blue-300 hover:bg-blue-50/30 cursor-pointer transition-all group">
                      <input type="radio" name="downloadType" defaultChecked={type.id === 'commented'} className="mt-1" />
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <type.icon className="w-4 h-4 text-slate-400 group-hover:text-blue-600" />
                          <span className="text-sm font-bold text-slate-900">{type.title}</span>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">{type.desc}</p>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              <div className="p-6 bg-slate-50 flex gap-3">
                <Button variant="outline" className="flex-1" onClick={() => setShowDownloadModal(false)}>取消</Button>
                <Button variant="primary" className="flex-1" onClick={() => setShowDownloadModal(false)}>确认下载</Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Footer / Status Bar */}
      <footer className="bg-white border-t border-slate-200 px-6 py-2 flex items-center justify-between text-[10px] text-slate-400">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            AI 引擎已就绪
          </span>
          <span>模型: Gemini 3.1 Pro</span>
        </div>
        <div>© 2026 智能合同审查助手 - 专业级法律科技演示</div>
      </footer>
    </div>
  );
}
