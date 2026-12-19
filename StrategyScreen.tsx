import React, { useState } from 'react';
import { RoundData, PlayerSlot } from './types';
import { TEAMS, SLOTS, SUBSTITUTE_KEYS } from './constants';

interface Props {
  round: RoundData;
  onUpdateAssignment: (matchIdx: number, teamId: number, assignments: { [key: string]: string }) => void;
  onComplete: () => void;
}

type AssignmentKey = PlayerSlot | typeof SUBSTITUTE_KEYS[number];

const StrategyScreen: React.FC<Props> = ({ round, onUpdateAssignment, onComplete }) => {
  const [activeTeamId, setActiveTeamId] = useState<number | null>(null);
  const [tempAssignments, setTempAssignments] = useState<{ [slot: string]: string }>({});
  const [swapModal, setSwapModal] = useState<{ slot: AssignmentKey, playerName: string, prevSlot: string } | null>(null);

  const matchesForRound = round.matches;
  const allTeamIds = matchesForRound.flatMap(m => [m.team1Id, m.team2Id]);

  const isTeamDone = (teamId: number) => {
    const match = matchesForRound.find(m => m.team1Id === teamId || m.team2Id === teamId);
    if (!match) return false;
    const assignments = match.assignments[teamId];
    return SLOTS.every(slot => !!assignments[slot]) &&
      SUBSTITUTE_KEYS.every(key => !!assignments[key]);
  };

  const startRegistration = (teamId: number) => {
    setActiveTeamId(teamId);
    setTempAssignments({});
  };

  const handleSelectPlayer = (slot: AssignmentKey, playerName: string) => {
    if (playerName === "") {
      setTempAssignments(prev => {
        const next = { ...prev };
        delete next[slot];
        return next;
      });
      return;
    }
    const prevSlotEntry = Object.entries(tempAssignments).find(([s, name]) => s !== slot && name === playerName);
    if (prevSlotEntry) {
      setSwapModal({ slot, playerName, prevSlot: prevSlotEntry[0] });
      return;
    }
    setTempAssignments(prev => ({ ...prev, [slot]: playerName }));
  };

  const executeSwap = () => {
    if (!swapModal) return;
    setTempAssignments(prev => {
      const next = { ...prev };
      delete next[swapModal.prevSlot];
      next[swapModal.slot] = swapModal.playerName;
      return next;
    });
    setSwapModal(null);
  };

  const submitRegistration = () => {
    if (activeTeamId === null) return;
    const keys = [...SLOTS, ...SUBSTITUTE_KEYS];
    const selected = keys.map(key => tempAssignments[key] || "");
    if (selected.some(name => !name) || new Set(selected).size !== 6) {
      alert("出場選手4名と補欠2名を、重複なく選択してください。");
      return;
    }
    const matchIdx = matchesForRound.findIndex(m => m.team1Id === activeTeamId || m.team2Id === activeTeamId);
    onUpdateAssignment(matchIdx, activeTeamId, tempAssignments);
    setActiveTeamId(null);
  };

  const canProceed = allTeamIds.every(id => isTeamDone(id));
  const activeTeam = activeTeamId ? TEAMS.find(t => t.id === activeTeamId) : null;
  const remaining = [...SLOTS, ...SUBSTITUTE_KEYS].filter(key => !tempAssignments[key]).length;

  return (
    <div className="space-y-10 animate-fadeIn max-w-3xl mx-auto">
      <div className="text-center">
        <h2 className="text-3xl font-black font-serif-shogi text-white">オーダー登録 (4 vs 4)</h2>
        <div className="accent-line mt-4 mb-2"></div>
        <p className="text-stone-400 font-bold text-sm tracking-widest uppercase">各チーム6名から出場4名・補欠2名を登録</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {allTeamIds.map(id => {
          const team = TEAMS.find(t => t.id === id);
          const done = isTeamDone(id);
          return (
            <button key={id} onClick={() => !done && startRegistration(id)} disabled={done}
              className={`p-8 card text-left transition-all border-2 relative group ${done ? 'opacity-40 border-transparent grayscale cursor-default' : 'hover:border-amber-600 border-stone-800'}`}>
              <div className="flex justify-between items-center">
                <div>
                  <div className="text-amber-600 text-[10px] font-black uppercase tracking-widest mb-1">TEAM NAME</div>
                  <div className="text-2xl font-black text-white">{team?.name}</div>
                  <div className="mt-1 text-[10px] font-bold text-stone-500 uppercase tracking-widest">登録人数6名（出場4名・補欠2名）</div>
                </div>
                <div className={`w-4 h-4 rounded-full ${done ? 'bg-stone-600' : 'bg-amber-600 animate-pulse'}`}></div>
              </div>
            </button>
          );
        })}
      </div>

      {activeTeam && (
        <div className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-[#121110] w-full max-w-md p-8 rounded-xl border border-stone-700 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="text-center">
              <div className="text-amber-600 font-black text-xs tracking-widest uppercase mb-1">Registration Form</div>
              <h3 className="text-3xl font-black font-serif-shogi text-white">{activeTeam.name}</h3>
              <div className="mt-4 py-1 px-4 bg-stone-900 rounded-full inline-block">
                <span className="text-xs font-bold text-stone-400">{remaining > 0 ? `あと ${remaining} 名選択してください` : '6名の登録が完了'}</span>
              </div>
            </div>

            <div className="space-y-4">
              {SLOTS.map(slot => (
                <div key={slot} className="flex flex-col space-y-2">
                  <label className="text-xs font-black text-stone-500 uppercase">出場 Slot {slot}</label>
                  <select value={tempAssignments[slot] || ""} onChange={e => handleSelectPlayer(slot, e.target.value)}
                    className="bg-stone-900 border-2 border-stone-800 p-3 rounded-lg font-bold text-white focus:border-amber-600 outline-none">
                    <option value="">-- 選手を選択 --</option>
                    {activeTeam.players.map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
              ))}
              {SUBSTITUTE_KEYS.map((key, idx) => (
                <div key={key} className="flex flex-col space-y-2 pt-3 border-t border-stone-800">
                  <label className="text-xs font-black text-red-400 uppercase">補欠 {idx + 1}</label>
                  <select value={tempAssignments[key] || ""} onChange={e => handleSelectPlayer(key, e.target.value)}
                    className="bg-stone-900 border-2 border-red-900/60 p-3 rounded-lg font-bold text-white focus:border-red-500 outline-none">
                    <option value="">-- 補欠選手を選択 --</option>
                    {activeTeam.players.map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
              ))}
            </div>

            <div className="flex space-x-4 pt-4">
              <button onClick={() => setActiveTeamId(null)} className="flex-1 py-4 btn-outline rounded-lg font-black">戻る</button>
              <button onClick={submitRegistration} disabled={remaining > 0}
                className="flex-1 py-4 btn-primary rounded-lg shadow-xl disabled:opacity-20">確定</button>
            </div>
          </div>
        </div>
      )}

      {swapModal && (
        <div className="fixed inset-0 z-[60] bg-black/90 flex items-center justify-center p-4">
          <div className="bg-stone-900 p-8 rounded-xl border border-stone-700 max-w-sm w-full space-y-8 shadow-2xl text-center">
            <div className="space-y-3">
              <p className="text-xl font-black text-white">選手が重複しています</p>
              <p className="text-stone-400 font-medium">「<span className="text-white font-bold">{swapModal.playerName}</span>」は既に {swapModal.prevSlot.startsWith('substitute') ? '補欠' : `Slot ${swapModal.prevSlot}`} で選ばれています。入れ替えますか？</p>
            </div>
            <div className="flex space-x-4">
              <button onClick={() => setSwapModal(null)} className="flex-1 py-4 btn-outline rounded-lg">キャンセル</button>
              <button onClick={executeSwap} className="flex-1 py-4 btn-primary rounded-lg">入れ替える</button>
            </div>
          </div>
        </div>
      )}

      {canProceed && (
        <div className="flex justify-center pt-10">
          <button onClick={onComplete} className="w-full py-6 btn-primary rounded-xl text-2xl shadow-2xl border-b-4 border-amber-800">
            全チーム登録完了：次へ進む
          </button>
        </div>
      )}
    </div>
  );
};

export default StrategyScreen;
