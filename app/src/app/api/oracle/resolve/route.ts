import { NextResponse } from 'next/server';
import { ethers } from 'ethers';
import { ethosClient } from '@/lib/ethos/client';

// Oracle private key for signing resolutions
const ORACLE_PRIVATE_KEY = process.env.ORACLE_PRIVATE_KEY || '';

interface ResolveRequest {
    marketId: number;
    targetUserkey: string;
    predictionType: 'SCORE_THRESHOLD' | 'SCORE_CHANGE' | 'REVIEW_VOTES' | 'VOUCH_COUNT' | 'SLASH_EVENT';
    threshold: number;
    startValue?: number; // For SCORE_CHANGE, the starting value
}

export async function POST(request: Request) {
    try {
        const body: ResolveRequest = await request.json();
        const { marketId, targetUserkey, predictionType, threshold, startValue } = body;

        if (!ORACLE_PRIVATE_KEY) {
            return NextResponse.json({ error: 'Oracle not configured' }, { status: 500 });
        }

        // Fetch current data from Ethos API
        let result = false;

        switch (predictionType) {
            case 'SCORE_THRESHOLD': {
                // Check if score >= threshold
                const scoreData = await ethosClient.getScoreByUserkey(targetUserkey);
                result = scoreData.score >= threshold;
                break;
            }

            case 'SCORE_CHANGE': {
                // Check if score changed by threshold amount
                const scoreData = await ethosClient.getScoreByUserkey(targetUserkey);
                if (startValue !== undefined) {
                    const change = scoreData.score - startValue;
                    result = threshold > 0 ? change >= threshold : change <= threshold;
                }
                break;
            }

            case 'REVIEW_VOTES': {
                // Would need to fetch specific review activity
                // For now, return false as placeholder
                result = false;
                break;
            }

            case 'VOUCH_COUNT': {
                // Would need to count vouches in time period
                // For now, return false as placeholder
                result = false;
                break;
            }

            case 'SLASH_EVENT': {
                // Would need to check for slash activities
                // For now, return false as placeholder
                result = false;
                break;
            }
        }

        // Create signature
        const timestamp = Math.floor(Date.now() / 1000);
        const messageHash = ethers.solidityPackedKeccak256(
            ['uint256', 'bool', 'uint256'],
            [marketId, result, timestamp]
        );

        const wallet = new ethers.Wallet(ORACLE_PRIVATE_KEY);
        const signature = await wallet.signMessage(ethers.getBytes(messageHash));

        return NextResponse.json({
            marketId,
            result,
            timestamp,
            signature,
            oracleAddress: wallet.address,
        });

    } catch (error) {
        console.error('Oracle resolution error:', error);
        return NextResponse.json(
            { error: 'Failed to resolve market' },
            { status: 500 }
        );
    }
}

// Health check
export async function GET() {
    const hasKey = !!process.env.ORACLE_PRIVATE_KEY;

    return NextResponse.json({
        status: 'ok',
        configured: hasKey,
    });
}
