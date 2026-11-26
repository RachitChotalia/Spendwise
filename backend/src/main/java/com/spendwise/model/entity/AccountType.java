package com.spendwise.model.entity;

/**
 * Account types following standard double-entry bookkeeping.
 * <ul>
 *   <li>ASSET – things you own (cash, bank, investments)</li>
 *   <li>LIABILITY – things you owe (credit card, loans)</li>
 *   <li>EQUITY – owner's equity / opening balances</li>
 *   <li>INCOME – money earned</li>
 *   <li>EXPENSE – money spent</li>
 * </ul>
 */
public enum AccountType {
    ASSET,
    LIABILITY,
    EQUITY,
    INCOME,
    EXPENSE
}
