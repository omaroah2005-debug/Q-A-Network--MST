import java.util.*;

/*
 * QA Project - Network Models
 * Method: Minimum Spanning Tree (Prim's algorithm)
 */
public class NetworkSolver {

    static Scanner input = new Scanner(System.in);
    static final int INF = 1000000000; // a very big number

    // =====================================================
    //  Helper methods
    // =====================================================

    // reads a whole number between min and max, repeats if wrong
    static int readInt(String message, int min, int max) {
        while (true) {
            System.out.print(message);
            if (input.hasNextInt()) {
                int value = input.nextInt();
                if (value >= min && value <= max) {
                    return value;
                }
                System.out.println("Error: number must be between " + min + " and " + max);
            } else {
                System.out.println("Error: please enter a whole number");
                input.next(); // throw away the wrong input
            }
        }
    }

    // prints a square matrix
    static void printMatrix(int[][] m, int rows, int cols) {
        for (int i = 0; i < rows; i++) {
            for (int j = 0; j < cols; j++) {
                System.out.printf("%6d", m[i][j]);
            }
            System.out.println();
        }
    }

    // =====================================================
    //  MAIN MENU
    // =====================================================
    public static void main(String[] args) {
        int choice = 0;

        while (choice != 2) {
            System.out.println("\n==============================");
            System.out.println("   NETWORK MODELS - MINIMUM   ");
            System.out.println("==============================");
            System.out.println("1. Minimum Spanning Tree (Prim)");
            System.out.println("2. Exit");
            choice = readInt("Your choice: ", 1, 2);

            if (choice == 1) {
                solveMST();
            }
        }
        System.out.println("Goodbye!");
    }

    // =====================================================
    //  Read the graph, then find the minimum spanning tree
    // =====================================================
    static void solveMST() {
        System.out.println("\n--- Minimum Spanning Tree ---");
        int n = readInt("Number of nodes: ", 2, 15);
        int[][] g = new int[n][n]; // adjacency matrix, 0 = no link

        // undirected graph: read each link once
        System.out.println("Enter weight of each link (0 = no link):");
        for (int i = 0; i < n; i++) {
            for (int j = i + 1; j < n; j++) {
                g[i][j] = readInt("Node " + (i + 1) + " <-> Node " + (j + 1) + ": ", 0, INF);
                g[j][i] = g[i][j];
            }
        }

        System.out.println("\nAdjacency Matrix:");
        printMatrix(g, n, n);

        minSpanningTree(g, n);
    }

    // ---- Minimum Spanning Tree using Prim ----
    static void minSpanningTree(int[][] g, int n) {
        boolean[] inTree = new boolean[n];
        inTree[0] = true; // start from node 1
        long minTotal = 0;
        List<String> edges = new ArrayList<>();

        for (int count = 1; count < n; count++) {
            // find the minimum weight link from the tree to a new node
            int minFrom = -1, minTo = -1;
            long minWeight = Long.MAX_VALUE;
            for (int i = 0; i < n; i++) {
                if (inTree[i]) {
                    for (int j = 0; j < n; j++) {
                        if (!inTree[j] && g[i][j] > 0 && g[i][j] < minWeight) {
                            minWeight = g[i][j];
                            minFrom = i;
                            minTo = j;
                        }
                    }
                }
            }
            if (minTo == -1) {
                System.out.println("\n=== Result ===");
                System.out.println("The graph is not connected, no minimum spanning tree.");
                return;
            }
            inTree[minTo] = true;
            minTotal += minWeight;
            edges.add("Node " + (minFrom + 1) + " - Node " + (minTo + 1) + "   weight = " + minWeight);
        }

        System.out.println("\n=== Edges in the minimum spanning tree ===");
        for (String e : edges) {
            System.out.println(e);
        }
        System.out.println("\n=== Result ===");
        System.out.println("Minimum total weight = " + minTotal);
    }
}
