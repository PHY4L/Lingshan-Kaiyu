using System;
using JadeIncremental.Core;

namespace JadeIncremental.Systems
{
    /// <summary>
    /// 替代转生的长线玩法系统：银行杠杆贷款 + 信用评级（D→S）+ 违约查封惩戒 + 收藏家悬赏订单。
    /// </summary>
    public class BankAndOrdersSystem
    {
        private readonly GameConfigDatabase _db;

        public event Action<string> OnBankAlert;

        public BankAndOrdersSystem(GameConfigDatabase db) => _db = db;

        public CreditGradeConfig GetCurrentCreditGrade(GameState s)
        {
            var grades = _db.BankAndOrders.creditGrades;
            CreditGradeConfig best = grades[0];
            foreach (var g in grades)
                if (s.creditScore >= g.minScore) best = g;
            return best;
        }

        public bool TryTakeLoan(GameState s, double amount)
        {
            if (s.loan.hasLoan || amount <= 0.0) return false;
            var grade = GetCurrentCreditGrade(s);
            double clamped = Math.Min(amount, grade.maxLoan);

            s.loan.hasLoan = true;
            s.loan.principal = clamped;
            s.loan.remainingOwed = Math.Round(clamped * (1.0 + grade.interestRate), 2);
            s.loan.remainingSeconds = grade.durationSec;

            s.cash = Math.Round(s.cash + clamped, 2);
            OnBankAlert?.Invoke($"已放款 {CurrencyFormatter.FormatCash(clamped)}，须在 {grade.durationSec:0} 秒内偿还 {CurrencyFormatter.FormatCash(s.loan.remainingOwed)}");
            return true;
        }

        public bool TryRepayLoan(GameState s)
        {
            if (!s.loan.hasLoan || s.cash < s.loan.remainingOwed) return false;
            s.cash = Math.Round(s.cash - s.loan.remainingOwed, 2);
            s.loan.hasLoan = false;
            s.loan.remainingOwed = 0;
            s.loan.remainingSeconds = 0;
            s.creditScore += 20;
            OnBankAlert?.Invoke("贷款已按时还清！银行信用分 +20");
            return true;
        }

        public void TickLoan(GameState s, float dt)
        {
            if (!s.loan.hasLoan) return;
            s.loan.remainingSeconds -= dt;
            if (s.loan.remainingSeconds > 0f) return;

            // 到期自动扣款或违约惩罚
            if (s.cash >= s.loan.remainingOwed)
            {
                TryRepayLoan(s);
                return;
            }

            var pen = _db.BankAndOrders.defaultPenalty;
            double seized = Math.Round(s.cash * pen.cashSeizeRatio, 2);
            s.cash = Math.Round(s.cash - seized, 2);
            s.creditScore = Math.Max(0, s.creditScore - pen.creditScoreLoss);
            s.armFreezeTimer = pen.armFreezeDurationSec;
            s.loan.hasLoan = false;
            s.loan.remainingOwed = 0;
            OnBankAlert?.Invoke($"贷款逾期违约！划扣 {CurrencyFormatter.FormatCash(seized)}，信用 -{pen.creditScoreLoss}，机械臂被银行查封 {pen.armFreezeDurationSec:0} 秒！");
        }
    }
}
