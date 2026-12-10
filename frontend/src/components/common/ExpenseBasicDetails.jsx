import React from 'react';
import NeuInput from './Modal/NeuInput';

const ExpenseBasicDetails = ({ description, setDescription, amount, setAmount }) => {
    return (
        <>
            <NeuInput 
                label="What was this for?" 
                placeholder="e.g. Dmart Monthly Grocery Bill" 
                value={description} 
                onChange={(e) => setDescription(e.target.value)}
                required
            />

            <NeuInput 
                label="Total Amount" 
                prefix="₹"
                type="number" 
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
                min="1"
                step="any"
            />
        </>
    );
};

export default ExpenseBasicDetails;