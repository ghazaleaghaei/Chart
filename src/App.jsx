import MultiSeriesChart from "./components/MultiSeriesChart";
import SingleSeriesChart from "./components/SingleSeriesChart";
import data from "./data/data.json"

function App() {

    return (<main>
        {data.map((series) => {
            const value = series.data?.[0]?.[1];
            const isMulti = Array.isArray(value);
            return (
                <section
                    className="w-fit mx-auto p-10 space-y-10 divide-y text-center text-sky-900 divide-fuchsia-700"
                    key={series.title}
                >
                    <h3 className="block p-3 font-bold text-lg">{series.title}</h3>
                    {isMulti ? (
                        <MultiSeriesChart data={series.data} />
                    ) : (
                        <SingleSeriesChart data={series.data} />
                    )}
                </section>
            )
        })}
    </main>)
}

export default App
