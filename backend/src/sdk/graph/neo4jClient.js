import neo4j from 'neo4j-driver';

// Neo4jclient wraps the official neo4j-driver into a resuable class, so the rest of our agent SDK never deals with the low-level sessions
export class Neo4jClient {
  constructor({ uri, username, password, database = 'neo4j' }) {
    if (!uri || !username || !password) {
      throw new Error('Neo4jClient requires uri, username, and password.');
    }
    this.database = database;
    // Create one Driver instance per app (drivers are expensive to recreate)
    this.driver = neo4j.driver(uri, neo4j.auth.basic(username, password));
  }

  // check the credential and network and connectiviy actually works

  async connect() {
    await this.driver.verifyConnectivity();
    return true;
  }

  //  Run the cypher query with operational parameter -> Mode : "READ", "WRITE"

  async executeCypher(cypher, params={}, mode="WRITE") {
    const routing = mode === "READ" ? neo4j.routing.READ : neo4j.routing.WRITE

    const {records, summary} = await this.driver.executeQuery(cypher, params, {
        database: this.database,
        routing
    })
    //    convert each neo4j record into the plane JS key-value object
      const rows = records.map(record => {record.toObject()}) 

      return {
        rows, 
        updates: summary.counters.updates()
      }
  } 

//    close the drver 
async close() {
    await this.driver.close()
}

}
